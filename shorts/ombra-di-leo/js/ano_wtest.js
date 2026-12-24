import * as K from './ano_core.js';
export const W = K.W, H = K.H, meta = K.meta;
const { pose, poseBeast, poseGolem } = K;
let S;
const SC = [
  ['attack', () => ({ pos: [6, 3, -20], look: [0, 6, -45], fov: 50 })],
  ['ritual', () => ({ pos: [0, 2.4, 9], look: [0, 1.6, 0], fov: 42 })],
  ['night', () => ({ pos: [K.FOREST[0] + 1.5, 1.6, K.FOREST[2] + 4], look: [K.FOREST[0], 1.2, K.FOREST[2] - 4], fov: 44 })],
  ['infest', () => ({ pos: [K.INFEST[0] + 4, 2, K.INFEST[2] + 9], look: [K.INFEST[0], 1.2, K.INFEST[2]], fov: 46 })],
  ['dusk', () => ({ pos: [K.DUNGEON[0] + 2, 2, K.DUNGEON[2] + 2], look: [K.DUNGEON[0], 3.5, K.DUNGEON[2] - 11], fov: 48 })],
  ['temple', () => ({ pos: [K.TEMPLE[0] + 1.5, 1.8, K.TEMPLE[2] + 4], look: [K.TEMPLE[0], 2.2, K.TEMPLE[2] - 14], fov: 50 })],
  ['temple', () => ({ pos: [K.T_ARENA[0] + 5, 3, K.T_ARENA[2] + 8], look: [K.T_ARENA[0], 3.5, K.T_ARENA[2]], fov: 50 })],
  ['gold', () => ({ pos: [K.T_DOOR[0], 3, K.T_DOOR[2] + 14], look: [K.T_DOOR[0], 6, K.T_DOOR[2]], fov: 50 })],
  ['admin', () => ({ pos: [K.ADMIN[0], 1.8, K.ADMIN[2] - 7.5], look: [K.ADMIN[0], 2.6, K.ADMIN[2] + 2], fov: 50 })],
];
export async function init() {
  await K.start(1); S = K.S;
  const x = S.nameTex.userData.x; x.fillStyle = '#05080c'; x.fillRect(0, 0, 1024, 1024); x.fillStyle = '#7ae8ff'; x.font = '700 30px Mont'; for (let i = 0; i < 300; i++) x.fillText('NOME_' + i, (i % 6) * 170 + 10, Math.floor(i / 6) * 22 + 30); S.nameTex.needsUpdate = true;
  K.setEpisode({ endT: 999, env: (t) => K.envAt([[0, SC[Math.min(8, Math.floor(t))][0]], [99, SC[Math.min(8, Math.floor(t))][0]]], t), shots: [[0, (t) => SC[Math.min(8, Math.floor(t))][1]()]], stage, overlays: () => {}, end: () => {} });
}
function stage(t) {
  const i = Math.floor(t);
  pose(S.leo, { x: i === 1 ? 0 : i === 2 ? K.FOREST[0] : i === 3 ? K.INFEST[0] - 1 : i === 4 ? K.DUNGEON[0] : i >= 5 && i <= 7 ? K.TEMPLE[0] - 0.8 : 0, z: i === 1 ? 0.5 : i === 2 ? K.FOREST[2] - 2 : i === 3 ? K.INFEST[2] + 2 : i === 4 ? K.DUNGEON[2] - 6 : i === 5 ? K.TEMPLE[2] - 4 : i === 6 ? K.T_ARENA[2] + 4 : i === 7 ? K.T_DOOR[2] + 7 : -999, y: 0.6 * (i === 1), ry: i >= 4 ? Math.PI : 0, t, expr: 'determined' });
  pose(S.aria, { x: i === 3 ? K.INFEST[0] + 1 : i >= 4 && i <= 7 ? (i === 4 ? K.DUNGEON[0] + 1.2 : K.TEMPLE[0] + 0.8) : 0, z: i === 3 ? K.INFEST[2] + 2 : i === 4 ? K.DUNGEON[2] - 6 : i === 5 ? K.TEMPLE[2] - 4 : i === 6 ? K.T_ARENA[2] + 4 : i === 7 ? K.T_DOOR[2] + 7 : -999, ry: i >= 4 ? Math.PI : 0, t });
  pose(S.kael, { visible: false }); pose(S.guer, { x: 2, z: 2, y: 0.6, t, ry: -0.5 });
  S.npcs.forEach((A, k) => pose(A, { x: Math.sin(k / 16 * 6.28) * 10, z: Math.cos(k / 16 * 6.28) * 10, ry: Math.atan2(-Math.sin(k / 16 * 6.28), -Math.cos(k / 16 * 6.28)), t, size: 1 }));
  poseBeast(S.cityMon, { x: 0, z: -50, ry: 0, t, roar: 0.8 });
  poseBeast(S.plazaMon, { x: 6, z: -4, ry: -0.8, t, lunge: 0.3 });
  S.wolves.forEach((B, k) => poseBeast(B, { x: K.FOREST[0] - 2 + k * 2, z: K.FOREST[2] - 9, ry: 0, t, walk: t * 8, run: 1 }));
  S.shades.forEach((B, k) => poseBeast(B, { x: K.INFEST[0] - 4 + k * 2, z: K.INFEST[2] - 4, ry: 0, t }));
  poseBeast(S.mother, { x: K.INFEST[0], z: K.INFEST[2] - 8, t, roar: 0.5 });
  poseGolem(S.golem, { x: K.T_ARENA[0], z: K.T_ARENA[2], t, rise: 1, slamL: 0.4 });
  K.light('ritual', [0, 3, 0], 20); K.light('fire', [0, 4, -44], 30); K.light('temple', [K.TEMPLE[0], 6, K.TEMPLE[2] - 12], 18); K.light('gold', [K.T_DOOR[0], 6, K.T_DOOR[2] + 4], 20); K.light('screen', [K.ADMIN[0], 4, K.ADMIN[2] + 0], 14);
  S.bigDoor.forEach(g => g.userData.sym.material.opacity = 1);
  const x = S.adminTex.userData.x; x.fillStyle = '#1a0408'; x.fillRect(0, 0, 1024, 512); x.fillStyle = '#ff3a4a'; x.font = '900 80px Mont'; x.fillText('ANOMALIA', 300, 280); S.adminTex.needsUpdate = true;
}
export function draw(ctx, t) { K.draw(ctx, t); }
