import { THREE, boot, cam, render, makeSky, W, H } from './vx_engine.js';
import { character, pose, sword, PAL, npcPal } from './ano_rig.js';
export { W, H };
let S;
export async function init() {
  await boot('data/timeline_ano1.json');
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog('#8aa0c8', 20, 80);
  const sky = makeSky(scene); sky.u.top.value.set('#3a5aa8'); sky.u.mid.value.set('#c8d8f0'); sky.u.bot.value.set('#556');
  const hemi = new THREE.HemisphereLight('#c8d8ff', '#4a3a3a', 1.2); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff0d8', 2.6); sun.position.set(-4, 8, 6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); scene.add(sun);
  const g = new THREE.Mesh(new THREE.CircleGeometry(30, 32), new THREE.MeshStandardMaterial({ color: '#6a7a6a' })); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; scene.add(g);
  const leo = character({ kind: 'leo', seed: 1 }), aria = character({ kind: 'aria', seed: 2 }), kael = character({ kind: 'kael', seed: 3 }), npc = character({ kind: 'npc', pal: npcPal(4, 'maga'), seed: 4 }), guer = character({ kind: 'guer', seed: 5 });
  for (const c of [leo, aria, kael, npc, guer]) scene.add(c.root);
  const sw = sword({}); aria.hand.R.add(sw); sw.rotation.x = -Math.PI / 2;
  S = { scene, sky, leo, aria, kael, npc, guer };
}
export function draw(ctx, t) {
  const v = Math.floor(t) % 4;
  pose(S.leo, { x: -0.8, ry: 0.25, t, expr: ['neutral', 'determined', 'shock', 'focus'][v], glow: v === 3 ? 1 : 0, mouth: v === 2 ? 0.6 : 0, aR: [0.4, 0, 0.1, 0.8] });
  pose(S.aria, { x: 0.8, ry: -0.25, t, expr: ['calm', 'determined', 'worry', 'angry'][v], aR: [0.6, 0, 0.1, 0.5] });
  pose(S.kael, { x: 2.4, z: -1, ry: -0.4, t });
  pose(S.npc, { x: -2.4, z: -1, ry: 0.4, t, walk: t * 6 });
  pose(S.guer, { x: 0, z: -2.2, ry: 0, t, expr: 'smirk' });
  const m = t < 4 ? 0 : t < 8 ? 1 : 2;
  if (m === 0) cam([0, 1.5, 7.5], [0, 1.0, -0.5], 40);
  else if (m === 1) cam([-0.5, 1.58, 1.4], [-0.8, 1.55, 0], 32);
  else cam([0.55, 1.55, 1.35], [0.8, 1.52, 0], 32);
  S.sky.mesh.position.set(0, 0, 0);
  render(ctx, S.scene);
}
