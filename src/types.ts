import type * as THREE from 'three';

export type AnimRate = 'every' | '30' | '15' | 'distance';
export type Quality = 'high' | 'low';
export type RenderMode = 'skinned' | 'vat';

/** Every switch the comparison panel can flip. Stored with each test result. */
export interface Settings {
  count: number;
  gather: boolean;          // 밀집 모드: everyone heads for one spot
  lod: boolean;             // far characters become one instanced low-poly proxy
  lodDistance: number;      // metres from the camera
  shadows: boolean;
  cull: boolean;            // skip drawing and animating what the camera cannot see
  animRate: AnimRate;
  quality: Quality;         // procedural model detail
  textureSize: number;      // GLB texture cap in pixels (0 = original)
  renderScale: number;      // multiplier on the device pixel ratio
  maxPixelRatio: number;    // cap on the final pixel ratio
  renderMode: RenderMode;   // skinned (skeleton per character) or vat (baked animation, instanced)
  nearMax: number;          // at most this many (closest first) at full detail; 0 = no limit
  gatherSize: number;       // diameter of the gathering area (m)
  /** Recorded with results: walkable half-size and gathering diameter actually used (grow with the head count). */
  areaHalfM?: number; gatherUsedM?: number;
  player: boolean;          // a character the tester drives with the joystick / WASD
}

export interface ModelInfo {
  name: string;
  kind: 'procedural' | 'gltf';
  source: string;           // file name or URL
  trianglesPerCharacter: number;
  vertices: number;
  bones: number;
  clips: string[];
  textureSize: string;      // e.g. "1024x1024" or "-"
  fileBytes: number;
  loadMs: number;
}

/** One character on screen; the crowd only talks to this. */
export interface CharacterInstance {
  root: THREE.Object3D;
  mixer: THREE.AnimationMixer;
  meshes: THREE.Mesh[];
  /** The colour the far LOD proxy uses for this character. */
  proxyColor: THREE.Color;
  setMoving(moving: boolean): void;
  setShadow(on: boolean): void;
  setCulling(on: boolean): void;
  dispose(): void;
}

/** A posable copy of the model for baking animation textures. */
export interface BakeSource { root: THREE.Object3D; mesh: THREE.SkinnedMesh; idle: THREE.AnimationClip | null; walk: THREE.AnimationClip | null; material: THREE.Material; }

export interface CharacterTemplate {
  info: ModelInfo;
  create(rnd: () => number): CharacterInstance;
  bakeSource(): BakeSource;
  dispose(): void;
}
