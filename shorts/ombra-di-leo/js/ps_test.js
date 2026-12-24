import * as K from './ps_core.js';
import * as U from './ps_ui.js';
const { CITY, BATTLE, FOREST, ARENA, ABYSS, UNDER } = K;
export const W = 1080, H = 1920; export const meta = K.meta; let S;
const SH = [
  [CITY, 'playday', [0, 3, 16], [0, 1.5, 6]], [CITY, 'playday', [0, 14, 40], [0, 10, 0]], [BATTLE, 'battle', [0, 3, 14], [0, 1.5, 0]], [FOREST, 'forest', [0, 3, 22], [0, 1.5, 10]],
  [ARENA, 'arena', [0, 5, 18], [0, 2, 0]], [ABYSS, 'abyss', [0, -88, 14], [0, -95, 0]], [UNDER, 'under', [0, 4, 10], [0, 3, -20]], [UNDER, 'under', [-23, 6, -30], [-23, 9, -50]],
  [UNDER, 'under', [18, 5, -36], [18, 6, -50]], [UNDER, 'white', [18, 2.5, -54], [18, 2, -66]],
];
function stage(t) {
  const i = Math.floor(t) % SH.length, [B] = SH[i];
  const at = (A, dx, dz, ry = 0, o = {}) => K.pose(A, Object.assign({ t, x: B[0] + dx, y: B[1] + (o.y ?? 0), z: B[2] + dz, ry, expr: 'happy' }, o));
  at(S.nico, -1.5, 4, 0.3); at(S.luna, 0, 4, 0); at(S.brutus, 1.8, 3.5, -0.3);
  K.posePixel(S.pixel, { x: B[0] - 0.4, y: 1.9, z: B[2] + 5, ry: 0, expr: 'scan' });
  K.poseMonster(S.boss1, { x: B[0] - 5, z: B[2] - 3, ry: 0.4, expr: 'roar' }); K.poseMonster(S.boss2, { x: B[0] + 6, z: B[2] - 5, ry: -0.4, expr: 'angry' });
  K.poseDragon2(S.dragon, { x: B[0], y: 14, z: B[2] - 10, ry: 1.2, flap: t * 4 });
  S.players.forEach((A, k) => K.pose(A, { t, x: B[0] - 8 + (k % 7) * 2.6, z: B[2] - 1 - Math.floor(k / 7) * 2.5, ry: 0, expr: 'smile' }));
}
const env = (t) => K.ENV[SH[Math.floor(t) % SH.length][1]];
const mkShots = () => [[0, (t) => { const s = SH[Math.floor(t) % SH.length]; return { pos: s[2].map((v, j) => v + s[0][j]), look: s[3].map((v, j) => v + s[0][j]), fov: 50 }; }]];
function overlays(ctx, t) { U.hud(ctx, t, { goal: 'Difendi il villaggio' }); U.tag(ctx, U.headTop(S.nico), 'NICO', 1, { hp: 1 }); if (Math.floor(t) % 3 === 1) U.notif(ctx, t, Math.floor(t), Math.floor(t) + 0.9, { type: 'error', text: 'IMPOSSIBILE RILEVARE\nIL GIOCATORE', y: 700 }); }
export async function init() { await K.start(1); S = K.S; K.setEpisode({ stage, shots: mkShots(), env, overlays, end: () => {}, endT: 99 }); }
export function draw(ctx, t) { K.draw(ctx, t); }
