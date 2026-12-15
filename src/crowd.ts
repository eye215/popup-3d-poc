// Virtual users: random placement, wandering with turns, idle/walk, a gather mode where
// everyone heads for one spot, separation so they do not overlap, and the optimisation
// switches (LOD proxy, culling, animation update rate, shadows).
import * as THREE from 'three';
import type { CharacterInstance, CharacterTemplate, Settings } from './types';
import { seeded, randomOutfit } from './shared';
import { bakeVat, createVatCrowd, type VatInfo } from './vat';
import { createImpostors } from './impostor';

export const PLAZA = 26;                       // half-size of the venue's base square (m)
/** Walkable half-size and gathering diameter actually used; both grow with the head count so
 *  500–2000 people still fit (about 7 m² each when spread, 0.8 m² each when gathered). */
export const area = { half: PLAZA, gather: 20 };
export const areaFor = (count: number, gatherSize: number) => ({
  half: +Math.max(PLAZA, Math.sqrt(count * 7) / 2).toFixed(1),
  gather: +Math.max(gatherSize, 2 * Math.sqrt(count * .8 / Math.PI)).toFixed(1)
});
const SPEED = 1.4, RADIUS = .45, CELL = 1.5;

interface Agent {
  c: CharacterInstance | null;           // null in VAT mode (drawn by the shared instanced mesh)
  color: THREE.Color; phase: number; pos: THREE.Vector3; heading: number; target: THREE.Vector3;
  walking: boolean; wait: number; animAcc: number; far: boolean; slot: number; dist: number; inView: boolean;
}

export function createCrowd(scene: THREE.Scene, renderer: THREE.WebGLRenderer) {
  const agents: Agent[] = [];
  let rnd = seeded(1);
  let template: CharacterTemplate | null = null;
  let vat: ReturnType<typeof createVatCrowd> | null = null, vatInfo: VatInfo | null = null;
  let impostors: ReturnType<typeof createImpostors> | null = null;
  const gatherPoint = new THREE.Vector3(0, 0, 0);
  // Far LOD: one instanced low-poly figure for every far character (one draw call).
  const proxyGeometry = (() => {
    const body = new THREE.CapsuleGeometry(.24, .5, 2, 6); body.translate(0, .62, 0);
    const head = new THREE.SphereGeometry(.3, 8, 6); head.translate(0, 1.38, 0);
    const g = new THREE.BufferGeometry();
    const merge = [body.toNonIndexed(), head.toNonIndexed()];
    const pos = new Float32Array(merge.reduce((n, x) => n + x.attributes.position.count * 3, 0));
    let o = 0; for (const m of merge) { pos.set(m.attributes.position.array as Float32Array, o); o += m.attributes.position.count * 3; }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
  })();
  const proxyMaterial = new THREE.MeshStandardMaterial({ roughness: .9 });
  let proxy: THREE.InstancedMesh = new THREE.InstancedMesh(proxyGeometry, proxyMaterial, 1);
  proxy.count = 0; proxy.frustumCulled = false; scene.add(proxy);
  const marker = new THREE.Mesh(new THREE.RingGeometry(3.6, 4, 48), new THREE.MeshBasicMaterial({ color: '#ff7a59', transparent: true, opacity: .55 }));
  marker.rotation.x = -Math.PI / 2; marker.position.y = .02; marker.visible = false; scene.add(marker);

  // Inside the gathering circle, spread evenly over its area.
  const randomSpot = (gather: boolean) => gather
    ? (() => { const r = Math.sqrt(rnd()) * area.gather / 2, a = rnd() * Math.PI * 2; return gatherPoint.clone().add(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r)); })()
    : new THREE.Vector3((rnd() * 2 - 1) * area.half, 0, (rnd() * 2 - 1) * area.half);

  function populate(next: CharacterTemplate, settings: Settings) {
    clear(); template = next; rnd = seeded(20261203); Object.assign(area, areaFor(settings.count, settings.gatherSize)); marker.scale.setScalar(area.gather / 8);
    if (proxy.instanceMatrix.count < settings.count) {
      scene.remove(proxy); proxy.dispose();
      proxy = new THREE.InstancedMesh(proxyGeometry, proxyMaterial, Math.max(1, settings.count)); proxy.count = 0; proxy.frustumCulled = false; scene.add(proxy);
    }
    if (settings.renderMode === 'vat') {
      // Bake the clips once, then every character is an instance of one mesh.
      const baked = bakeVat(template.bakeSource()); vatInfo = baked.info;
      vat = createVatCrowd(scene, baked, Math.max(1, settings.count));
      // Far characters: 8-view photos of the same model (2 triangles each).
      impostors = createImpostors(renderer, scene, template.bakeSource(), Math.max(1, settings.count));
    }
    for (let i = 0; i < settings.count; i++) {
      const c = vat ? null : template.create(rnd);
      // In gather mode the crowd starts already packed around the spot (the worst case).
      const pos = randomSpot(settings.gather);
      if (c) { c.root.position.copy(pos); scene.add(c.root); c.setShadow(settings.shadows); c.setCulling(settings.cull); }
      const color = c ? c.proxyColor : randomOutfit(rnd).top;
      agents.push({ c, color, phase: rnd() * 10, pos, heading: rnd() * Math.PI * 2, target: randomSpot(settings.gather), walking: rnd() < .6, wait: rnd() * 3, animAcc: rnd() / 15, far: false, slot: i, dist: 0, inView: true });
    }
  }
  function clear() { for (const a of agents) a.c?.dispose(); agents.length = 0; proxy.count = 0; vat?.dispose(); vat = null; vatInfo = null; impostors?.dispose(); impostors = null; }
  function apply(settings: Settings) {
    area.gather = areaFor(agents.length, settings.gatherSize).gather; marker.scale.setScalar(area.gather / 8);
    for (const a of agents) { a.c?.setShadow(settings.shadows); a.c?.setCulling(settings.cull); a.target = randomSpot(settings.gather); a.walking = true; }
    marker.visible = settings.gather;
  }

  // Uniform grid for neighbour lookups (separation), rebuilt every frame: O(n).
  const grid = new Map<number, Agent[]>();
  const key = (x: number, z: number) => (Math.floor(x / CELL) + 512) * 1024 + Math.floor(z / CELL) + 512;
  const frustum = new THREE.Frustum(), projView = new THREE.Matrix4(), sphere = new THREE.Sphere(new THREE.Vector3(), 1.1);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3();
  const stats = { visible: 0, far: 0, animated: 0 };

  function update(dt: number, elapsed: number, camera: THREE.Camera, settings: Settings, obstacle: THREE.Vector3 | null = null) {
    grid.clear();
    for (const a of agents) { const k = key(a.pos.x, a.pos.z); let cell = grid.get(k); if (!cell) grid.set(k, cell = []); cell.push(a); }
    projView.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); frustum.setFromProjectionMatrix(projView);
    const interval = settings.animRate === '30' ? 1 / 30 : settings.animRate === '15' ? 1 / 15 : 0;
    stats.visible = stats.far = stats.animated = 0; let proxies = 0;
    vat?.begin(elapsed); impostors?.begin(camera);
    for (const a of agents) {
      // Behaviour: walk to the target, then wait a moment and pick another one.
      if (a.walking) {
        const dx = a.target.x - a.pos.x, dz = a.target.z - a.pos.z, d = Math.hypot(dx, dz);
        if (d < .3) { a.walking = false; a.wait = 1 + rnd() * (settings.gather ? 2 : 4); }
        else {
          let vx = dx / d, vz = dz / d;
          // Separation from neighbours in the 3×3 cells around.
          const cx = Math.floor(a.pos.x / CELL), cz = Math.floor(a.pos.z / CELL);
          for (let ix = -1; ix <= 1; ix++) for (let iz = -1; iz <= 1; iz++) {
            const cell = grid.get((cx + ix + 512) * 1024 + cz + iz + 512); if (!cell) continue;
            for (const b of cell) {
              if (b === a) continue;
              const ox = a.pos.x - b.pos.x, oz = a.pos.z - b.pos.z, od = Math.hypot(ox, oz);
              if (od < RADIUS * 2 && od > 1e-4) { const push = (RADIUS * 2 - od) / (RADIUS * 2) * 1.6; vx += ox / od * push; vz += oz / od * push; }
            }
          }
          // Make way for the tester's own character.
          if (obstacle) { const ox = a.pos.x - obstacle.x, oz = a.pos.z - obstacle.z, od = Math.hypot(ox, oz); if (od < 1.2 && od > 1e-4) { const push = (1.2 - od) / 1.2 * 2.5; vx += ox / od * push; vz += oz / od * push; } }
          const len = Math.hypot(vx, vz) || 1;
          a.pos.x = THREE.MathUtils.clamp(a.pos.x + vx / len * SPEED * dt, -area.half, area.half);
          a.pos.z = THREE.MathUtils.clamp(a.pos.z + vz / len * SPEED * dt, -area.half, area.half);
          const want = Math.atan2(vx, vz); let turn = want - a.heading; turn = Math.atan2(Math.sin(turn), Math.cos(turn));
          a.heading += turn * Math.min(1, dt * 8);
        }
      } else if ((a.wait -= dt) <= 0) { a.target = randomSpot(settings.gather); a.walking = true; }
      a.c?.setMoving(a.walking);
      if (a.c) { a.c.root.position.copy(a.pos); a.c.root.rotation.y = a.heading; }

      a.dist = a.pos.distanceTo(camera.position);
      sphere.center.set(a.pos.x, .85, a.pos.z);
      a.inView = !settings.cull || frustum.intersectsSphere(sphere);
    }
    // Full detail for at most `nearMax` characters in view, closest first; the rest use the far LOD.
    let nearRank: Set<Agent> | null = null;
    if (settings.nearMax > 0) {
      const seen = agents.filter(a => a.inView).sort((x, y) => x.dist - y.dist);
      nearRank = new Set(seen.slice(0, settings.nearMax));
    }
    for (const a of agents) {
      const distance = a.dist, inView = a.inView;
      a.far = (settings.lod && distance > settings.lodDistance) || (!!nearRank && !nearRank.has(a));
      if (a.c) a.c.root.visible = inView && !a.far;
      else if (inView && !a.far) { vat!.push(a.pos, a.heading, a.walking, a.phase, a.color); stats.animated++; }
      else if (inView) impostors!.push(a.pos, a.heading, a.walking, a.phase, a.color, camera.position, elapsed);
      if (inView) stats.visible++;
      if (a.far && inView && !vat) {
        stats.far++;
        const bob = a.walking ? Math.abs(Math.sin(elapsed * 9 + a.slot)) * .05 : 0;
        m4.compose(p.set(a.pos.x, bob, a.pos.z), q.setFromAxisAngle(up, a.heading), s.set(1, 1, 1));
        proxy.setMatrixAt(proxies, m4); proxy.setColorAt(proxies, a.color); proxies++;
      }
      // Animation: only for drawn, near characters (when culling), at the chosen rate.
      if (a.far && inView && vat) stats.far++;
      if (a.c && (a.c.root.visible || !settings.cull)) {
        const every = settings.animRate === 'distance' ? (distance < 15 ? 0 : 1 / 10) : interval;
        a.animAcc += dt;
        if (a.animAcc >= every) { a.c.mixer.update(a.animAcc); a.animAcc = 0; stats.animated++; }
      }
    }
    vat?.end(); impostors?.end();
    proxy.count = proxies; proxy.instanceMatrix.needsUpdate = true; if (proxy.instanceColor) proxy.instanceColor.needsUpdate = true;
  }
  function setGatherPoint(x: number, z: number) { gatherPoint.set(x, 0, z); marker.position.set(x, .02, z); }
  return { populate, clear, apply, update, setGatherPoint, stats, get count() { return agents.length; }, get template() { return template; }, get vatInfo() { return vatInfo; } };
}
