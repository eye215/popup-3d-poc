// 내 캐릭터: one full-detail character the tester drives with an on-screen joystick (phones)
// or WASD / arrow keys (PC). Movement is relative to the camera, the character turns to
// where it goes, and the camera follows it, so stutter while steering is easy to feel and measure.
import * as THREE from 'three';
import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { CharacterInstance, CharacterTemplate } from './types';
import { seeded } from './shared';
import { area } from './crowd';

const SPEED = 3.2, TURN = 10;

export function createPlayer(scene: THREE.Scene, camera: THREE.Camera, controls: OrbitControls, pad: HTMLElement) {
  const pos = new THREE.Vector3(0, 0, 6);
  let heading = Math.PI, instance: CharacterInstance | null = null, enabled = true, moving = false;
  const input = { x: 0, z: 0 }, keys = new Set<string>();

  // ---------- Joystick ----------
  const knob = pad.querySelector('i') as HTMLElement;
  let pointer: number | null = null, cx = 0, cy = 0;
  const radius = () => pad.clientWidth / 2;
  const setKnob = (x: number, y: number) => { knob.style.transform = `translate(${x}px, ${y}px)`; };
  pad.addEventListener('pointerdown', e => { pointer = e.pointerId; pad.setPointerCapture(e.pointerId); const r = pad.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; move(e); e.preventDefault(); });
  const move = (e: PointerEvent) => {
    if (e.pointerId !== pointer) return;
    let dx = e.clientX - cx, dy = e.clientY - cy; const d = Math.hypot(dx, dy), max = radius() * .6;
    if (d > max) { dx *= max / d; dy *= max / d; }
    setKnob(dx, dy); input.x = dx / max; input.z = dy / max;
  };
  pad.addEventListener('pointermove', move);
  const release = (e: PointerEvent) => { if (e.pointerId !== pointer) return; pointer = null; input.x = input.z = 0; setKnob(0, 0); };
  pad.addEventListener('pointerup', release); pad.addEventListener('pointercancel', release);
  // ---------- Keys ----------
  const KEYS: Record<string, [number, number]> = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
  addEventListener('keydown', e => { if (KEYS[e.code] && !(e.target instanceof HTMLSelectElement)) { keys.add(e.code); e.preventDefault(); } });
  addEventListener('keyup', e => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());

  const forward = new THREE.Vector3(), right = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), delta = new THREE.Vector3();
  return {
    pos,
    get moving() { return moving; },
    get enabled() { return enabled; },
    /** Give the player the current model (a full-detail, skinned copy). */
    attach(template: CharacterTemplate) {
      instance?.dispose();
      instance = template.create(seeded(7)); instance.setShadow(true); instance.setCulling(false);
      instance.root.visible = enabled; scene.add(instance.root);
    },
    setEnabled(on: boolean) { enabled = on; pad.hidden = !on; if (instance) instance.root.visible = on; if (!on) { input.x = input.z = 0; moving = false; } },
    update(dt: number) {
      if (!instance || !enabled) return;
      let ix = input.x, iz = input.z;
      for (const k of keys) { ix += KEYS[k][0]; iz += KEYS[k][1]; }
      const len = Math.hypot(ix, iz); if (len > 1) { ix /= len; iz /= len; }
      moving = len > .08;
      if (moving) {
        // Screen up is away from the camera along the ground.
        camera.getWorldDirection(forward); forward.y = 0; forward.normalize(); right.crossVectors(forward, up);
        delta.copy(right).multiplyScalar(ix).addScaledVector(forward, -iz).multiplyScalar(SPEED * dt);
        const before = pos.clone();
        pos.add(delta); pos.x = THREE.MathUtils.clamp(pos.x, -area.half, area.half); pos.z = THREE.MathUtils.clamp(pos.z, -area.half, area.half);
        const want = Math.atan2(delta.x, delta.z); let turn = want - heading; turn = Math.atan2(Math.sin(turn), Math.cos(turn));
        heading += turn * Math.min(1, dt * TURN);
        // The camera keeps its angle and distance and moves with the character.
        delta.subVectors(pos, before); camera.position.add(delta); controls.target.add(delta);
      }
      instance.setMoving(moving); instance.mixer.update(dt);
      instance.root.position.copy(pos); instance.root.rotation.y = heading;
    },
    /** Bring the camera back over the player (after switching the mode on). */
    focus() { const off = camera.position.clone().sub(controls.target); controls.target.set(pos.x, .8, pos.z); camera.position.copy(controls.target).add(off); }
  };
}
