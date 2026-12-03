// Personaggi di "L'Ombra di Leo": LEO, L'OMBRA (silhouette nera di Leo), NONNA ADA, BRICIOLA (gatta grigia).
import { OUT, TAU, tone, toneU, flat, ellipse, circle, rrect, blob, fluffy, limb, line, curve, clamp, lerp, glow } from './draw.js';
import { face, legsAndShoes, arms } from './kit.js';

export const PAL = {
  leo: { skin: '#ffd9bd', skinS: '#efb08f', hair: '#26222e', hairS: '#121018', hood: '#ffc93a', hoodS: '#f09e26', jeans: '#3f63b8', jeansS: '#2f4b8f', shoe: '#ffffff', shoeS: '#d9d4e6', stripe: '#c9cfe0', iris: '#7a4422' },
  nonna: { skin: '#f6cfb2', skinS: '#e0a989', hair: '#f4f2f7', hairS: '#cfcbdb', shawl: '#8d5cc9', shawlS: '#6c3fa8', dress: '#79b394', dressS: '#5a9176', shoe: '#7a4a35', shoeS: '#5a3424', iris: '#4a3a30', glass: '#c99a2e' },
  cat: { fur: '#9aa0b2', furS: '#767c90', light: '#ffffff', lightS: '#dfe3ee', eye: '#ffd23f', nose: '#ff9fb2', collar: '#ff5d6c', bell: '#ffd34d' },
};
export const SHADOW = '#0d0a14';

// ---------------------------------------------------------------- COMPAGNI DI CLASSE (stesso corpo di Leo, palette e capelli diversi)
export const KIDS = {
  mia: { hair: 'pigtails', lash: true, dress: true, pal: { skin: '#ffdcc2', skinS: '#f0b494', hair: '#e8602e', hairS: '#bf4418', hood: '#4cc27a', hoodS: '#33a061', jeans: '#ffdcc2', jeansS: '#f0b494', iris: '#3f8a4a', stripe: '#4cc27a', shoe: '#e0484a', shoeS: '#b83436' } },
  sofia: { hair: 'pigtails', lash: true, pal: { skin: '#f9d3b4', skinS: '#e9ad8c', hair: '#8a4a26', hairS: '#653218', hood: '#ff8fb8', hoodS: '#e06a96', jeans: '#7b5cc9', jeansS: '#5e43a3', iris: '#3f8a4a', stripe: '#ff8fb8' } },
  tommaso: { hair: 'curly', glasses: '#3d6fd1', pal: { skin: '#ffe0c8', skinS: '#f0b898', hair: '#e8742e', hairS: '#c45618', hood: '#5cc98a', hoodS: '#3ea56c', jeans: '#a8774a', jeansS: '#84593a', iris: '#4a6ab8', stripe: '#5cc98a' } },
  marta: { hair: 'bob', lash: true, pal: { skin: '#c98e63', skinS: '#a86f48', hair: '#1f1a26', hairS: '#0e0c14', hood: '#7fd0ff', hoodS: '#55aee6', jeans: '#3f63b8', jeansS: '#2f4b8f', iris: '#5a3420', stripe: '#7fd0ff' } },
  selene: { hair: 'pony', lash: true, jacket: true, pal: { skin: '#ffe0cc', skinS: '#f0b49a', hair: '#e8382e', hairS: '#b0201c', hood: '#ffe23d', hoodS: '#e8b416', jeans: '#2b2f55', jeansS: '#1d2040', iris: '#d98a1a', stripe: '#2b2f55', shoe: '#2b2f55', shoeS: '#1d2040' } },
  dorian: { hair: 'messy', scarf: true, pal: { skin: '#f6d6c0', skinS: '#ddb096', hair: '#46526e', hairS: '#2e3850', hood: '#3d5468', hoodS: '#2c3e50', jeans: '#262b3a', jeansS: '#181c28', iris: '#5aa8b8', stripe: '#3d5468', shoe: '#5a6070', shoeS: '#40454f' } },
  // Bruno nel 1975 (il nonno da bambino): occhiali marroni tondi (gli stessi del nonno), maglione ruggine, pantaloncini e calzettoni
  bruno: { hair: 'short', glasses: '#6a3e22', shorts: true, pal: { skin: '#ffdcc4', skinS: '#efb594', hair: '#7a4a2a', hairS: '#56321a', hood: '#d9673a', hoodS: '#b44e26', jeans: '#7a5a3a', jeansS: '#5c4128', iris: '#5a3a22', stripe: '#f2c14e', shoe: '#7a4a35', shoeS: '#5a3424' } },
  // la bambina del 2075 (ultima foto)
  nova: { hair: 'bob', lash: true, pal: { skin: '#f0c49e', skinS: '#d9a078', hair: '#5a3d8a', hairS: '#3f2866', hood: '#4fd1c5', hoodS: '#2fb0a4', jeans: '#3a3f6a', jeansS: '#2a2e52', iris: '#3f8a4a', stripe: '#4fd1c5' } },
  // Tommaso della serie "Il gatto che tutti hanno dimenticato": tondo, cappellino rosso, maglietta verde
  tom: { hair: 'cap', sx: 1.14, pal: { skin: '#ffdcc0', skinS: '#f0b494', hair: '#6a4630', hairS: '#4b2f1f', hood: '#4cbf72', hoodS: '#36a05a', jeans: '#4a5f9a', jeansS: '#364878', iris: '#5a3a22', stripe: '#4cbf72', cap: '#e8423a', capS: '#b82e28' } },
  // Chi è davvero il Custode?: Ettore da bambino (berretto di lana azzurro col pompon, cappottino marrone) e Rosa a dieci anni
  ettore: { hair: 'beanie', pal: { skin: '#ffdcc4', skinS: '#efb594', hair: '#5a3a26', hairS: '#3e2618', hood: '#9a6a44', hoodS: '#7a5032', jeans: '#4a4038', jeansS: '#342c26', iris: '#5a7ab8', stripe: '#3d6fd1', cap: '#3d6fd1', capS: '#2a52a8', shoe: '#4a3426', shoeS: '#32241a' } },
  rosak: { hair: 'pigtails', lash: true, dress: true, pal: { skin: '#ffdcc2', skinS: '#f0b494', hair: '#8a5230', hairS: '#653a20', hood: '#9a6ad8', hoodS: '#7a4ab8', jeans: '#ffdcc2', jeansS: '#f0b494', iris: '#6a4a2a', stripe: '#9a6ad8', shoe: '#e0484a', shoeS: '#b83436' } },
  gio: { hair: 'short', pal: { skin: '#f3c9a6', skinS: '#dda57f', hair: '#6a4630', hairS: '#4b2f1f', hood: '#ff7a6b', hoodS: '#e0574a', jeans: '#4a4f6a', jeansS: '#363a52', iris: '#6a4a2a', stripe: '#ff7a6b' } },
};
function pigtails(ctx, hx, hy, r, sway, P) {
  for (const q of [-1, 1]) {
    ctx.save(); ctx.translate(hx + q * r * 1.0, hy - r * 0.42); ctx.rotate(q * (0.95 + sway * 2));
    tone(ctx, blob([[-34, -10], [34, -10], [46, 90], [20, 170], [-20, 170], [-46, 90]], 0.7), P.hair, P.hairS, q * 8, 0, 6);
    ctx.restore();
    flat(ctx, circle(hx + q * r * 0.98, hy - r * 0.46, 22), '#ffd34d', 5);
  }
}
/** coda alta che ondeggia (Selene) */
export function ponytail(ctx, hx, hy, r, t, P, sw = 1) {
  const a = Math.sin(t * 2.4) * 0.1 * sw + 0.25 * (sw > 1 ? 1 : 0);
  ctx.save(); ctx.translate(hx + r * 0.62, hy - r * 0.7); ctx.rotate(-0.35 + a); ctx.scale(0.72, 0.72);
  tone(ctx, blob([[-34, -6], [30, -18], [70, 60], [74, 170], [44, 280], [10, 330], [16, 240], [-10, 150], [-26, 60]], 0.55), P.hair, P.hairS, 10, 0, 6);
  ctx.restore();
  flat(ctx, circle(hx + r * 0.62, hy - r * 0.7, 20), '#ffe23d', 5);
}
function kidHair(ctx, HS, hx, hy, r, tn, t, sw, P, back) {
  if (HS === 'beanie') {                    // berretto di lana col risvolto e il pompon
    kidHair(ctx, 'short', hx, hy, r, tn, t, sw, P, back);
    const dome = blob([[hx - r * 1.06, hy - r * 0.3], [hx - r * 0.92, hy - r * 0.9], [hx - r * 0.4, hy - r * 1.16], [hx + r * 0.4, hy - r * 1.16], [hx + r * 0.92, hy - r * 0.9], [hx + r * 1.06, hy - r * 0.3], [hx, hy - r * 0.42]], 0.55);
    tone(ctx, dome, P.cap, P.capS, -10, -8, 6.5);
    tone(ctx, rrect(hx - r * 1.1, hy - r * 0.52, r * 2.2, r * 0.3, r * 0.14), P.capS, P.capS, 0, 0, 6);
    for (let i = -3; i <= 3; i++) line(ctx, [[hx + i * r * 0.26, hy - r * 0.5], [hx + i * r * 0.26, hy - r * 0.26]], 3, 'rgba(255,255,255,0.35)');
    tone(ctx, circle(hx, hy - r * 1.2, r * 0.2), '#ffffff', '#dfe6f2', 0, 0, 5);
    return;
  }
  if (HS === 'cap') {                       // capelli corti + cappellino rosso con visiera
    kidHair(ctx, 'short', hx, hy, r, tn, t, sw, P, back);
    const dome = blob([[hx - r * 1.04, hy - r * 0.38], [hx - r * 0.9, hy - r * 0.86], [hx - r * 0.4, hy - r * 1.12], [hx + r * 0.4, hy - r * 1.12], [hx + r * 0.9, hy - r * 0.86], [hx + r * 1.04, hy - r * 0.38], [hx, hy - r * 0.5]], 0.55);
    tone(ctx, dome, P.cap, P.capS, -10, -8, 6.5);
    if (!back) {
      tone(ctx, blob([[hx - r * 0.95 + tn, hy - r * 0.46], [hx + r * 0.95 + tn, hy - r * 0.46], [hx + r * 0.8 + tn * 1.4, hy - r * 0.26], [hx + tn * 1.4, hy - r * 0.2], [hx - r * 0.8 + tn * 1.4, hy - r * 0.26]], 0.6), P.capS, P.capS, 0, 0, 6);
      flat(ctx, ellipse(hx + tn * 0.5, hy - r * 0.8, r * 0.2, r * 0.14), '#ffffff', 5);
    } else line(ctx, [[hx - r * 0.3, hy - r * 0.44], [hx + r * 0.3, hy - r * 0.44]], 10, '#ffffff');
    flat(ctx, circle(hx, hy - r * 1.12, r * 0.08), P.capS, 5);
    return;
  }
  const sway = Math.sin(t * 2.6) * 0.08 * sw;
  if (HS === 'pony') {
    // frangia spazzata di lato + ciocche ai lati del viso (la coda si disegna dietro la testa)
    const h = back ? blob([[hx - r * 1.02, hy + r * 0.2], [hx - r, hy - r * 0.55], [hx - r * 0.45, hy - r * 1.03], [hx + r * 0.45, hy - r * 1.03], [hx + r, hy - r * 0.55], [hx + r * 1.02, hy + r * 0.2], [hx, hy + r * 0.45]], 0.55)
      : blob([[hx - r * 1.06, hy + r * 0.45], [hx - r * 1.04, hy - r * 0.55], [hx - r * 0.55, hy - r * 1.03], [hx + r * 0.55, hy - r * 1.03], [hx + r * 1.04, hy - r * 0.55], [hx + r * 1.06, hy + r * 0.45], [hx + r * 0.86, hy + r * 0.3], [hx + r * 0.84, hy - r * 0.28], [hx + r * 0.45 + tn, hy - r * 0.5], [hx + r * 0.1 + tn, hy - r * 0.22], [hx - r * 0.2 + tn, hy - r * 0.5], [hx - r * 0.5 + tn, hy - r * 0.3], [hx - r * 0.84, hy - r * 0.28], [hx - r * 0.86, hy + r * 0.3]], 0.42);
    tone(ctx, h, P.hair, P.hairS, -12, -10, 6.5);
  } else if (HS === 'messy') {
    // capelli spettinati che cadono sugli occhi (Dorian)
    const h = back ? blob([[hx - r * 1.04, hy + r * 0.3], [hx - r, hy - r * 0.55], [hx - r * 0.45, hy - r * 1.05], [hx + r * 0.45, hy - r * 1.05], [hx + r, hy - r * 0.55], [hx + r * 1.04, hy + r * 0.3], [hx, hy + r * 0.62]], 0.55)
      : blob([[hx - r * 1.08, hy + r * 0.2], [hx - r * 1.04, hy - r * 0.6], [hx - r * 0.5, hy - r * 1.06], [hx + r * 0.5, hy - r * 1.08], [hx + r * 1.06, hy - r * 0.6], [hx + r * 1.08, hy + r * 0.2], [hx + r * 0.9, hy - r * 0.1], [hx + r * 0.7 + tn, hy - r * 0.18], [hx + r * 0.5 + tn, hy - r * 0.42], [hx + r * 0.25 + tn, hy - r * 0.12], [hx + tn, hy - r * 0.4], [hx - r * 0.3 + tn, hy - r * 0.1], [hx - r * 0.5 + tn, hy - r * 0.42], [hx - r * 0.75 + tn, hy - r * 0.15], [hx - r * 0.9, hy - r * 0.1]], 0.35);
    tone(ctx, h, P.hair, P.hairS, -12, -10, 6.5);
  } else if (HS === 'pigtails') {
    // due codini che oscillano + frangia
    if (back) pigtails(ctx, hx, hy, r, sway, P);
    const h = back ? blob([[hx - r * 1.02, hy + r * 0.3], [hx - r, hy - r * 0.55], [hx - r * 0.45, hy - r * 1.02], [hx + r * 0.45, hy - r * 1.02], [hx + r, hy - r * 0.55], [hx + r * 1.02, hy + r * 0.3], [hx, hy + r * 0.6]], 0.55)
      : blob([[hx - r * 1.03, hy + r * 0.05], [hx - r * 1.0, hy - r * 0.55], [hx - r * 0.55, hy - r * 0.98], [hx + r * 0.55, hy - r * 0.98], [hx + r * 1.0, hy - r * 0.55], [hx + r * 1.03, hy + r * 0.05], [hx + r * 0.8, hy - r * 0.32], [hx + r * 0.35 + tn, hy - r * 0.44], [hx + tn, hy - r * 0.36], [hx - r * 0.35 + tn, hy - r * 0.46], [hx - r * 0.8, hy - r * 0.32]], 0.5);
    tone(ctx, h, P.hair, P.hairS, -12, -10, 6.5);
  } else if (HS === 'curly') {
    // ricci rossi: tanti cerchi uniti
    const pth = new Path2D(); const R = [[-0.95, -0.15, 0.32], [-0.85, -0.55, 0.36], [-0.5, -0.88, 0.4], [0, -1.0, 0.42], [0.5, -0.88, 0.4], [0.85, -0.55, 0.36], [0.95, -0.15, 0.32]];
    if (back) R.push([-0.5, -0.3, 0.5], [0.5, -0.3, 0.5], [0, -0.2, 0.55], [-0.75, 0.2, 0.32], [0.75, 0.2, 0.32], [0, 0.35, 0.45]);
    else R.push([-0.35, -0.55, 0.3], [0.3, -0.6, 0.3]);
    R.forEach(([dx, dy, rr], i) => pth.addPath(circle(hx + dx * r + (dy < -0.5 ? tn * 0.3 : 0), hy + dy * r + Math.sin(t * 3 + i) * 2 * sw, rr * r)));
    toneU(ctx, pth, P.hair, P.hairS, -12, -10, 6);
  } else if (HS === 'bob') {
    const h = back ? blob([[hx - r * 1.08, hy + r * 0.55], [hx - r * 1.04, hy - r * 0.55], [hx - r * 0.5, hy - r * 1.04], [hx + r * 0.5, hy - r * 1.04], [hx + r * 1.04, hy - r * 0.55], [hx + r * 1.08, hy + r * 0.55], [hx, hy + r * 0.62]], 0.5)
      : blob([[hx - r * 1.1, hy + r * 0.55], [hx - r * 1.06, hy - r * 0.5], [hx - r * 0.55, hy - r * 1.04], [hx + r * 0.55, hy - r * 1.04], [hx + r * 1.06, hy - r * 0.5], [hx + r * 1.1, hy + r * 0.55], [hx + r * 0.84, hy + r * 0.55], [hx + r * 0.8, hy - r * 0.3], [hx + tn, hy - r * 0.42], [hx - r * 0.8, hy - r * 0.3], [hx - r * 0.84, hy + r * 0.55]], 0.4);
    ctx.save(); ctx.translate(hx, hy - r); ctx.rotate(sway * 0.3); ctx.translate(-hx, -(hy - r)); tone(ctx, h, P.hair, P.hairS, -12, -10, 6.5); ctx.restore();
    flat(ctx, rrect(hx + r * 0.35, hy - r * 0.8, 70, 26, 13), '#ffd34d', 5);
  } else {
    // corti castani con ciuffetto laterale
    const h = back ? blob([[hx - r, hy + r * 0.2], [hx - r * 0.98, hy - r * 0.5], [hx - r * 0.45, hy - r * 1.02], [hx + r * 0.45, hy - r * 1.02], [hx + r * 0.98, hy - r * 0.5], [hx + r, hy + r * 0.2], [hx, hy + r * 0.6]], 0.55)
      : blob([[hx - r * 1.03, hy - r * 0.05], [hx - r * 1.0, hy - r * 0.55], [hx - r * 0.55, hy - r * 1.0], [hx + r * 0.3, hy - r * 1.06], [hx + r * 1.0, hy - r * 0.6], [hx + r * 1.03, hy - r * 0.05], [hx + r * 0.84, hy - r * 0.3], [hx + r * 0.2 + tn, hy - r * 0.58], [hx - r * 0.5 + tn, hy - r * 0.42], [hx - r * 0.86, hy - r * 0.3]], 0.5);
    tone(ctx, h, P.hair, P.hairS, -12, -10, 6.5);
  }
}
/** volto che diventa "ombra": velo scuro + occhi bianchi a mandorla (k 0..1) */
function shadowFace(ctx, hx, hy, r, turn, k, blink = 0) {
  ctx.save(); ctx.clip(ellipse(hx, hy, r + 2, r * 0.95 + 2));
  ctx.globalAlpha = k * 0.96; ctx.fillStyle = SHADOW; ctx.fillRect(hx - r - 10, hy - r - 10, r * 2 + 20, r * 2 + 20); ctx.restore();
  ctx.save(); ctx.globalAlpha = k;
  for (const s of [-1, 1]) {
    const ex = hx + s * r * 0.36 + turn * r * 0.22, ey = hy + r * 0.1, w = 44, h = 26 * (1 - clamp(blink));
    ctx.save(); ctx.translate(ex, ey); ctx.rotate(s * 0.18);
    const a = new Path2D(); a.moveTo(-w, 0); a.quadraticCurveTo(0, -h * 2, w, 0); a.quadraticCurveTo(0, h * 1.4, -w, 0); a.closePath();
    glow(ctx, 0, 0, 90, 'rgba(255,255,255,0.35)', 0.5); ctx.fillStyle = '#fff'; ctx.fill(a); ctx.restore();
  }
  ctx.restore();
}

// ---------------------------------------------------------------- LEO
/** p: { t, expr, mouth, blink, look, turn, headTilt, hands, armsFront, walk, lean, back (di spalle), tears, extra, bounce, flip } */
export function drawLeo(ctx, x, y, sc, p = {}) {
  const K = p.kid ? KIDS[p.kid] : null;
  const P = K ? { ...PAL.leo, ...K.pal } : PAL.leo, t = p.t || 0, HS = K ? K.hair : 'spiky';
  ctx.save(); ctx.translate(x, y); ctx.scale(sc * (p.flip ? -1 : 1) * ((K && K.sx) || 1), sc);
  const br = Math.sin(t * 2.3) * (p.breathe ?? 1);
  const walking = p.walk !== undefined && !Number.isNaN(p.walk);
  const bob = walking ? -Math.abs(Math.sin(p.walk * TAU)) * 14 : 0;
  ctx.translate(0, bob + (p.bounce || 0));
  const lean = p.lean || 0;
  if (!p.noGroundShadow) { ctx.fillStyle = 'rgba(20,10,40,0.22)'; ctx.fill(ellipse(0, -6 - bob, 140, 24)); }
  const hipY = -200;
  legsAndShoes(ctx, P, p, hipY, P.jeans, P.jeansS, !!(K && K.shorts));
  if (K && K.shorts) for (const q of [-1, 1]) tone(ctx, blob([[q * 8, hipY - 10], [q * 118, hipY - 10], [q * 112, hipY + 60], [q * 14, hipY + 60]], 0.3), P.jeans, P.jeansS, q * 6, 0, 6);
  ctx.save(); ctx.translate(0, hipY); ctx.rotate(lean); ctx.scale(1, 1 + br * 0.012 - (p.slump || 0) * 0.04); ctx.translate(0, -hipY);
  const torso = blob([[-96, -405], [96, -405], [122, -300], [128, -188], [0, -178], [-128, -188], [-122, -300]], 0.55);
  const drawArms = arms(ctx, P, { ...p, hands: p.hands ? p.hands.map(h => h && [h[0], h[1] + (p.slump || 0) * 30]) : [[-150, -172 + (p.slump || 0) * 20], [150, -172 + (p.slump || 0) * 20]] }, -385 + (p.slump || 0) * 22, 102, P.hood, P.hoodS, false);
  if (p.backpack && !p.back) tone(ctx, rrect(-132, -430, 264, 250, 60), '#ff6b6b', '#d84f50', 0, -10, 6);
  tone(ctx, torso, P.hood, P.hoodS, 18, 0, 6);
  if (K && K.dress && !p.back) {
    // vestito: gonna svasata, colletto bianco, cintura
    tone(ctx, blob([[-122, -232], [122, -232], [170, -92], [0, -80], [-170, -92]], 0.35), P.hood, P.hoodS, 16, 0, 6);
    tone(ctx, rrect(-124, -246, 248, 30, 14), P.hoodS, P.hoodS, 0, 0, 5);
    tone(ctx, blob([[-90, -410], [0, -360], [90, -410], [60, -420], [0, -396], [-60, -420]], 0.6), '#ffffff', '#e6e2f0', 0, -6, 5);
    for (let i = 0; i < 3; i++) flat(ctx, circle(0, -340 + i * 34, 7), '#ffffff', 3);
  }
  if (p.backpack && p.back) { tone(ctx, rrect(-100, -430, 200, 240, 50), '#ff6b6b', '#d84f50', 0, -12, 6); tone(ctx, rrect(-70, -320, 140, 90, 24), '#ff8a8a', '#e06a6a', 0, -6, 5); }
  if (p.backpack && !p.back) for (const s of [-1, 1]) line(ctx, [[s * 72, -418], [s * 84, -250]], 16, '#d84f50');
  if (!p.back && K && K.jacket) {
    // giacca con colletto alto e zip, fulmine sul petto (Selene)
    line(ctx, [[0, -398], [0, -190]], 6, P.hoodS);
    tone(ctx, blob([[-104, -418], [-30, -380], [0, -400], [30, -380], [104, -418], [70, -458], [-70, -458]], 0.6), P.hoodS, P.hoodS, 0, 0, 6);
    flat(ctx, blob([[-70, -330], [-50, -330], [-62, -300], [-46, -300], [-78, -258], [-68, -292], [-84, -292]], 0.05), '#2b2f55', 3);
    tone(ctx, rrect(-128, -214, 256, 30, 14), '#2b2f55', '#1d2040', 0, 0, 5);
  } else if (!p.back && !(K && K.dress)) {
    if (K && K.shorts) { ctx.save(); ctx.clip(torso); flat(ctx, rrect(-140, -330, 280, 34, 0), P.stripe, 0); flat(ctx, rrect(-140, -280, 280, 16, 0), '#ffffff', 0); ctx.restore(); }
    tone(ctx, blob([[-70, -290], [70, -290], [86, -212], [-86, -212]], 0.3), P.hood, P.hoodS, 0, -10, 5);
    tone(ctx, blob([[-110, -418], [-40, -385], [0, -372], [40, -385], [110, -418], [60, -440], [-60, -440]], 0.7), P.hood, P.hoodS, 0, -10, 6);
    line(ctx, [[-28, -386], [-32, -330]], 6); line(ctx, [[28, -386], [32, -330]], 6);
    ctx.fillStyle = '#fff'; ctx.fill(circle(-32, -326, 7)); ctx.fill(circle(32, -326, 7));
  } else if (p.back) {
    // cappuccio sulla schiena
    tone(ctx, blob([[-105, -420], [105, -420], [80, -300], [0, -280], [-80, -300]], 0.6), P.hood, P.hoodS, 0, -12, 6);
    curve(ctx, -60, -330, 0, -300, 60, -330, 5, P.hoodS);
  }
  ctx.restore();
  if (!p.armsFront) drawArms();
  // testa
  const hx = 0, hy = -585 + br * 3 + (p.slump || 0) * 24, r = 176;
  ctx.save(); ctx.translate(hx, hy + 120); ctx.rotate(p.headTilt || 0); ctx.translate(-hx, -(hy + 120));
  const turn = p.turn || 0;
  if (HS === 'pony' && !p.back) ponytail(ctx, hx, hy, r, t, P, p.sway ?? 1);
  if (HS === 'pigtails' && !p.back) pigtails(ctx, hx, hy, r, Math.sin(t * 2.6) * 0.08 * (p.sway ?? 1), P);
  for (const s of [-1, 1]) tone(ctx, ellipse(hx + s * r * 0.98 + turn * -12, hy + r * 0.18, 30, 38), P.skin, P.skinS, s * 6, 0, 6);
  tone(ctx, ellipse(hx, hy, r, r * 0.95), P.skin, P.skinS, turn * -10 + 14, 10, 6.5);
  const sw = p.sway ?? 1, tn = turn * 26;
  if (p.back) {
    // nuca: capelli che coprono tutta la testa
    const hair = blob([[hx - r * 1.0, hy + r * 0.25], [hx - r * 0.98, hy - r * 0.5], [hx - r * 0.45, hy - r * 1.02], [hx + r * 0.45, hy - r * 1.02], [hx + r * 0.98, hy - r * 0.5], [hx + r * 1.0, hy + r * 0.25], [hx + r * 0.6, hy + r * 0.62], [hx, hy + r * 0.72], [hx - r * 0.6, hy + r * 0.62]], 0.55);
    tone(ctx, hair, P.hair, P.hairS, 12, -10, 6.5);
  } else {
    // capelli neri corti con punte
    const hair = blob([[hx - r * 1.03, hy + r * 0.0], [hx - r * 1.0, hy - r * 0.55], [hx - r * 0.6, hy - r * 0.95], [hx, hy - r * 1.05], [hx + r * 0.6, hy - r * 0.95], [hx + r * 1.0, hy - r * 0.55], [hx + r * 1.03, hy + r * 0.0], [hx + r * 0.86, hy - r * 0.2], [hx + r * 0.62 + tn, hy - r * 0.42], [hx + r * 0.42 + tn, hy - r * 0.3], [hx + r * 0.2 + tn, hy - r * 0.5], [hx - r * 0.05 + tn, hy - r * 0.32], [hx - r * 0.3 + tn, hy - r * 0.52], [hx - r * 0.55 + tn, hy - r * 0.34], [hx - r * 0.86, hy - r * 0.2]], 0.45);
    if (HS === 'spiky') tone(ctx, hair, P.hair, P.hairS, -12, -10, 6.5);
    else kidHair(ctx, HS, hx, hy, r, tn, t, sw, P, false);
  }
  if (p.back && HS !== 'spiky') kidHair(ctx, HS, hx, hy, r, tn, t, sw, P, true);
  if (p.back && HS === 'pony') ponytail(ctx, hx, hy, r, t, P, p.sway ?? 1);
  // ciuffo a punta che oscilla
  const tf = Math.sin(t * 3.1) * 0.12 * sw + (p.tuftKick || 0);
  if (HS === 'spiky') for (const [dx, a0, k] of [[-40, -0.5, 0.8], [30, 0.15, 1.15], [90, 0.6, 0.75]]) {
    ctx.save(); ctx.translate(hx + dx * (p.back ? 1 : 1) + tn * 0.4, hy - r * 0.9); ctx.rotate(a0 + tf * k); ctx.scale(k, k);
    tone(ctx, blob([[-26, 14], [-12, -40], [8, -96], [22, -36], [26, 14]], 0.5), P.hair, P.hairS, 0, 0, 5.5);
    ctx.restore();
  }
  ctx.save(); ctx.globalAlpha = 0.18; curve(ctx, hx - r * 0.55, hy - r * 0.66, hx - r * 0.25, hy - r * 0.92, hx + r * 0.15, hy - r * 0.92, 12, '#fff'); ctx.restore();
  if (!p.back && !p.noFace) face(ctx, hx, hy, r, p, P, { noLash: !(K && K.lash) });
  if (!p.back && !p.noFace && K && K.glasses) { const ox = turn * r * 0.22, gy = hy + r * 0.12; for (const q of [-1, 1]) { ctx.beginPath(); ctx.arc(hx + ox + q * r * 0.36, gy, r * 0.29, 0, TAU); ctx.lineWidth = 8; ctx.strokeStyle = K.glasses; ctx.stroke(); } curve(ctx, hx + ox - r * 0.08, gy - 4, hx + ox, gy - 14, hx + ox + r * 0.08, gy - 4, 7, K.glasses); }
  if (!p.back && (p.shadowEyes || 0) > 0) shadowFace(ctx, hx, hy, r, turn, p.shadowEyes, p.blink);
  if (p.halfDark) { ctx.save(); ctx.clip(ellipse(hx, hy, r + 4, r * 0.95 + 4)); const g = ctx.createLinearGradient(hx - 40, 0, hx + 60, 0); g.addColorStop(0, 'rgba(10,8,30,0)'); g.addColorStop(1, `rgba(10,8,30,${0.55 * p.halfDark})`); ctx.fillStyle = g; ctx.fillRect(hx - r, hy - r, r * 2, r * 2); ctx.restore(); }
  ctx.restore();
  if (p.armsFront) drawArms();
  if (p.extra) p.extra(ctx);
  ctx.restore();
}

// ---------------------------------------------------------------- L'OMBRA (silhouette nera di Leo + occhi bianchi a mandorla)
let OFF = null, OCX = null;
/**
 * o: { pose (come drawLeo), skewX, squashY (1=in piedi, 0.2=sdraiata a terra), alpha, eyes (0..1), sad (0..1), smile (0..1), stretch }
 * Disegnata con i piedi in (x,y).
 */
export function drawOmbra(ctx, x, y, sc, pose = {}, o = {}) {
  if (!OFF) { OFF = document.createElement('canvas'); OFF.width = 1200; OFF.height = 1250; OCX = OFF.getContext('2d'); }
  const c = OCX; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, 1200, 1250);
  drawLeo(c, 600, 1180, 1, { ...pose, noFace: true, noGroundShadow: true, extra: undefined });
  c.globalCompositeOperation = 'source-in'; c.fillStyle = o.color || SHADOW; c.fillRect(0, 0, 1200, 1250); c.globalCompositeOperation = 'source-over';
  ctx.save(); ctx.globalAlpha *= o.alpha ?? 1;
  ctx.translate(x, y); ctx.transform(1, 0, o.skewX || 0, 1, 0, 0); ctx.scale(sc * (pose.flip ? -1 : 1), sc * (o.squashY ?? 1) * (o.stretch || 1));
  if (o.blur) ctx.filter = `blur(${o.blur}px)`;
  ctx.drawImage(OFF, -600, -1180);
  ctx.filter = 'none';
  // occhi
  const eyes = o.eyes ?? 1;
  if (eyes > 0) {
    const t = pose.t || 0, br = Math.sin(t * 2.3) * (pose.breathe ?? 1), hy = -585 + br * 3 + (pose.slump || 0) * 24, r = 176, turn = pose.turn || 0;
    ctx.save(); ctx.translate(0, hy + 120); ctx.rotate(pose.headTilt || 0); ctx.translate(0, -(hy + 120));
    const sad = o.sad || 0, blink = clamp(pose.blink || 0);
    for (const s of [-1, 1]) {
      const ex = s * r * 0.36 + turn * r * 0.22, ey = hy + r * 0.1 + sad * 14;
      const w = 44 * (1 - sad * 0.3) * eyes, h = 26 * (1 - sad * 0.45) * (1 - blink) * eyes;
      ctx.save(); ctx.translate(ex, ey); ctx.rotate(s * (0.18 + sad * 0.25));
      const a = new Path2D(); a.moveTo(-w, 0); a.quadraticCurveTo(0, -h * 2, w, 0); a.quadraticCurveTo(0, h * 1.4, -w, 0); a.closePath();
      glow(ctx, 0, 0, 90, 'rgba(255,255,255,0.35)', 0.5 * eyes);
      ctx.fillStyle = '#ffffff'; ctx.fill(a);
      ctx.restore();
    }
    if ((o.smile || 0) > 0) {
      const k = o.smile; ctx.save(); ctx.globalAlpha *= k;
      curve(ctx, turn * 40 - 70 * k, hy + r * 0.55, turn * 40, hy + r * 0.55 + 40 * k, turn * 40 + 70 * k, hy + r * 0.55, 7, '#ffffff'); ctx.restore();
    }
    ctx.restore();
  }
  ctx.restore();
  // oggetti in mano (es. cartellino del nome): a colori, non anneriti
  if (pose.extra) { ctx.save(); ctx.globalAlpha *= o.alpha ?? 1; ctx.translate(x, y); ctx.scale(sc, sc); pose.extra(ctx); ctx.restore(); }
}

// ---------------------------------------------------------------- NONNA ADA
/** p: { t, expr, mouth, blink, look, turn, headTilt, hands, armsFront, walk, lantern: {lit, side ('R'|'L'), raise}, extra } */
export function drawNonna(ctx, x, y, sc, p = {}) {
  const P = { ...PAL.nonna, ...(p.pal || {}) }, t = p.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc * (p.flip ? -1 : 1), sc);
  const br = Math.sin(t * 1.9) * (p.breathe ?? 1);
  const walking = p.walk !== undefined && !Number.isNaN(p.walk);
  const bob = walking ? -Math.abs(Math.sin(p.walk * TAU)) * 10 : 0;
  ctx.translate(0, bob);
  ctx.fillStyle = 'rgba(20,10,40,0.22)'; ctx.fill(ellipse(0, -6 - bob, 150, 24));
  // scarpe
  for (const s of [-1, 1]) { const lift = walking ? Math.max(0, Math.sin(p.walk * TAU + (s > 0 ? Math.PI : 0))) * 20 : 0; tone(ctx, ellipse(s * 50, -18 - lift, 46, 22), P.shoe, P.shoeS, 0, -6, 6); }
  // vestito lungo
  ctx.save(); ctx.translate(0, -200); ctx.rotate(p.lean || 0.03); ctx.scale(1, 1 + br * 0.01); ctx.translate(0, 200);
  const dress = blob([[-100, -440], [100, -440], [130, -250], [168, -40], [0, -28], [-168, -40], [-130, -250]], 0.45);
  const drawArms = arms(ctx, P, p, -405, 104, P.dress, P.dressS, false);
  tone(ctx, dress, P.dress, P.dressS, 20, 0, 6);
  // grembiule
  tone(ctx, blob([[-70, -300], [70, -300], [92, -70], [-92, -70]], 0.4), '#fff4e6', '#ecdcc6', 0, -10, 5);
  // scialle viola con frange
  const shawl = blob([[-150, -420], [-60, -450], [60, -450], [150, -420], [150, -330], [80, -300], [0, -230], [-80, -300], [-150, -330]], 0.55);
  tone(ctx, shawl, P.shawl, P.shawlS, 0, -14, 6);
  ctx.save(); ctx.globalAlpha = 0.5; curve(ctx, -110, -400, -40, -330, 0, -250, 4, P.shawlS); curve(ctx, 110, -400, 40, -330, 0, -250, 4, P.shawlS); ctx.restore();
  for (let i = -6; i <= 6; i++) { const fx = i * 13, fy = -232 - Math.abs(i) * 11; line(ctx, [[fx, fy], [fx + Math.sin(t * 2 + i) * 3, fy + 22]], 4, P.shawlS); }
  flat(ctx, circle(0, -250, 12), '#ffd34d', 4);   // spilla
  ctx.restore();
  if (!p.armsFront) drawArms();
  // testa
  const hx = 0, hy = -600 + br * 2, r = 150, turn = p.turn || 0;
  ctx.save(); ctx.translate(hx, hy + 110); ctx.rotate(p.headTilt || 0); ctx.translate(-hx, -(hy + 110));
  // chignon
  tone(ctx, circle(hx + turn * 10, hy - r * 1.05, 62), P.hair, P.hairS, -8, -8, 6);
  line(ctx, [[hx - 50 + turn * 10, hy - r * 1.2], [hx + 60 + turn * 10, hy - r * 0.95]], 6, '#c99a2e');
  for (const s of [-1, 1]) tone(ctx, ellipse(hx + s * r * 0.98 + turn * -10, hy + r * 0.2, 26, 34), P.skin, P.skinS, s * 6, 0, 6);
  tone(ctx, ellipse(hx, hy, r, r * 0.98), P.skin, P.skinS, 12 + turn * -10, 10, 6.5);
  const hair = blob([[hx - r * 1.06, hy + r * 0.15], [hx - r * 1.0, hy - r * 0.6], [hx - r * 0.5, hy - r * 1.02], [hx + r * 0.5, hy - r * 1.02], [hx + r * 1.0, hy - r * 0.6], [hx + r * 1.06, hy + r * 0.15], [hx + r * 0.85, hy - r * 0.05], [hx + r * 0.55 + turn * 20, hy - r * 0.5], [hx + turn * 20, hy - r * 0.6], [hx - r * 0.55 + turn * 20, hy - r * 0.5], [hx - r * 0.85, hy - r * 0.05]], 0.6);
  tone(ctx, hair, P.hair, P.hairS, -10, -10, 6.5);
  face(ctx, hx, hy + 6, r, p, P, { noLash: true });
  // rughe e occhiali tondi dorati
  const ox = turn * r * 0.22, gy = hy + 6 + r * 0.12;
  for (const s of [-1, 1]) { line(ctx, [[hx + ox + s * r * 0.66, gy - 4], [hx + ox + s * r * 0.76, gy - 10]], 3, '#c98a6a'); line(ctx, [[hx + ox + s * r * 0.66, gy + 8], [hx + ox + s * r * 0.77, gy + 10]], 3, '#c98a6a'); }
  for (const s of [-1, 1]) { const gx = hx + ox + s * r * 0.36; ctx.fillStyle = 'rgba(200,230,255,0.15)'; ctx.fill(circle(gx, gy, r * 0.3)); ctx.beginPath(); ctx.arc(gx, gy, r * 0.3, 0, TAU); ctx.lineWidth = 7; ctx.strokeStyle = P.glass; ctx.stroke(); }
  curve(ctx, hx + ox - r * 0.07, gy - 4, hx + ox, gy - 14, hx + ox + r * 0.07, gy - 4, 6, P.glass);
  ctx.restore();
  if (p.armsFront) drawArms();
  if (p.extra) p.extra(ctx);
  ctx.restore();
}

// ---------------------------------------------------------------- NONNO BRUNO (anziano): calvo, capelli bianchi ai lati, baffi, occhiali tondi marroni, cardigan verde
/** p: { t, expr, mouth, blink, look, turn, headTilt, hands, armsFront, walk, extra, flip } — piedi in (x,y), alto ~900 a sc=1 */
export function drawNonno(ctx, x, y, sc, p = {}) {
  const P = { skin: '#f4cdb0', skinS: '#dea887', hair: '#f2f0f6', hairS: '#cfcbdb', iris: '#5a3a22', shoe: '#5a3a2a', shoeS: '#3e2618', jeans: '#6a6f86', jeansS: '#50546a', hood: '#5f8f6a', hoodS: '#47715a' };
  const t = p.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc * (p.flip ? -1 : 1), sc);
  const br = Math.sin(t * 1.8) * (p.breathe ?? 1);
  const walking = p.walk !== undefined && !Number.isNaN(p.walk);
  const bob = walking ? -Math.abs(Math.sin(p.walk * TAU)) * 10 : 0;
  ctx.translate(0, bob);
  if (!p.noGroundShadow) { ctx.fillStyle = 'rgba(20,10,40,0.22)'; ctx.fill(ellipse(0, -6 - bob, 150, 24)); }
  const hipY = -240;
  legsAndShoes(ctx, P, p, hipY, P.jeans, P.jeansS, false);
  ctx.save(); ctx.translate(0, hipY); ctx.rotate(p.lean || 0.04); ctx.scale(1, 1 + br * 0.01); ctx.translate(0, -hipY);
  const torso = blob([[-104, -470], [104, -470], [136, -340], [140, -222], [0, -210], [-140, -222], [-136, -340]], 0.55);
  const drawArms = arms(ctx, P, { ...p, hands: p.hands || [[-150, -210], [150, -210]] }, -450, 108, P.hood, P.hoodS, false);
  tone(ctx, torso, P.hood, P.hoodS, 18, 0, 6);
  // camicia e cardigan aperto con bottoni
  tone(ctx, blob([[-40, -468], [40, -468], [22, -230], [-22, -230]], 0.3), '#f6efe2', '#e2d8c4', 0, -6, 5);
  line(ctx, [[-36, -460], [-30, -226]], 6, P.hoodS); line(ctx, [[36, -460], [30, -226]], 6, P.hoodS);
  for (let i = 0; i < 4; i++) flat(ctx, circle(-44, -420 + i * 52, 7), '#c99a5a', 3);
  tone(ctx, blob([[-60, -476], [0, -446], [60, -476], [40, -490], [0, -470], [-40, -490]], 0.6), '#f6efe2', '#e2d8c4', 0, -4, 5);
  for (const q of [-1, 1]) tone(ctx, rrect(q * 86 - 34, -330, 68, 54, 12), P.hoodS, P.hoodS, 0, 0, 5);   // tasche
  ctx.restore();
  if (!p.armsFront) drawArms();
  // testa
  const hx = 0, hy = -650 + br * 2, r = 150, turn = p.turn || 0;
  ctx.save(); ctx.translate(hx, hy + 110); ctx.rotate(p.headTilt || 0); ctx.translate(-hx, -(hy + 110));
  for (const s of [-1, 1]) tone(ctx, ellipse(hx + s * r * 0.98 + turn * -10, hy + r * 0.18, 26, 34), P.skin, P.skinS, s * 6, 0, 6);
  tone(ctx, ellipse(hx, hy, r, r * 0.98), P.skin, P.skinS, 12 + turn * -10, 10, 6.5);
  ctx.save(); ctx.globalAlpha = 0.35; flat(ctx, ellipse(hx - r * 0.3, hy - r * 0.62, r * 0.25, r * 0.12, -0.3), '#ffffff', 0); ctx.restore();   // lucido della pelata
  for (const s of [-1, 1]) tone(ctx, fluffy(hx + s * r * 0.9 + turn * -8, hy - r * 0.2, r * 0.24, r * 0.4, 7, 0.2, s), P.hair, P.hairS, 0, 0, 5.5);
  face(ctx, hx, hy + 6, r, { ...p, mouth: 0 }, P, { noLash: true });
  // bocca sotto i baffi
  const m = clamp(p.mouth || 0), ox = turn * r * 0.22;
  if (m > 0.05) flat(ctx, ellipse(hx + ox, hy + r * 0.68 + m * 4, 20 + m * 8, 6 + m * 20), '#7a2a3a', 4);
  else if (p.expr === 'happy') curve(ctx, hx + ox - 26, hy + r * 0.64, hx + ox, hy + r * 0.76, hx + ox + 26, hy + r * 0.64, 5);
  else curve(ctx, hx + ox - 18, hy + r * 0.7, hx + ox, hy + r * 0.66, hx + ox + 18, hy + r * 0.7, 5);
  for (const q of [-1, 1]) { ctx.save(); ctx.translate(hx + ox + q * 4, hy + r * 0.5 - m * 5); ctx.rotate(q * (0.12 + m * 0.1)); tone(ctx, blob([[0, -6], [q * 34, -12], [q * 70, 2], [q * 76, 18], [q * 40, 18], [0, 12]], 0.5), P.hair, P.hairS, 0, 0, 5); ctx.restore(); }
  // rughe e occhiali tondi marroni (gli stessi di Bruno bambino)
  const gy = hy + 6 + r * 0.12;
  for (const s of [-1, 1]) { line(ctx, [[hx + ox + s * r * 0.66, gy - 4], [hx + ox + s * r * 0.76, gy - 10]], 3, '#c98a6a'); line(ctx, [[hx + ox + s * r * 0.66, gy + 8], [hx + ox + s * r * 0.77, gy + 10]], 3, '#c98a6a'); }
  curve(ctx, hx + ox - r * 0.5, hy - r * 0.42, hx + ox, hy - r * 0.5, hx + ox + r * 0.5, hy - r * 0.42, 3, '#d99a7a');
  for (const s of [-1, 1]) { const gx = hx + ox + s * r * 0.36; ctx.fillStyle = 'rgba(200,230,255,0.15)'; ctx.fill(circle(gx, gy, r * 0.3)); ctx.beginPath(); ctx.arc(gx, gy, r * 0.3, 0, TAU); ctx.lineWidth = 8; ctx.strokeStyle = '#6a3e22'; ctx.stroke(); }
  curve(ctx, hx + ox - r * 0.07, gy - 4, hx + ox, gy - 14, hx + ox + r * 0.07, gy - 4, 7, '#6a3e22');
  ctx.restore();
  if (p.armsFront) drawArms();
  if (p.extra) p.extra(ctx);
  ctx.restore();
}

/** lanterna di ottone (spenta o accesa). (x,y) = punto di presa (anello in alto) */
export function lantern(ctx, x, y, s, lit = 0, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 2.2) * 0.06);
  if (lit > 0) glow(ctx, 0, 120, 420, 'rgba(255,200,90,0.95)', lit * (0.85 + 0.15 * Math.sin(t * 9)));
  ctx.lineWidth = 8; ctx.strokeStyle = OUT; ctx.beginPath(); ctx.arc(0, 0, 22, Math.PI, 0); ctx.stroke();
  ctx.lineWidth = 4; ctx.strokeStyle = '#e8b84a'; ctx.beginPath(); ctx.arc(0, 0, 22, Math.PI, 0); ctx.stroke();
  tone(ctx, blob([[-40, 20], [40, 20], [60, 60], [-60, 60]], 0.2), '#e0ad44', '#b8862a', 0, -6, 5);
  const glass = rrect(-48, 60, 96, 130, 14);
  ctx.fillStyle = lit > 0 ? `rgba(255,${200 + 40 * lit},${120 + 60 * lit},${0.5 + 0.5 * lit})` : 'rgba(170,200,230,0.45)'; ctx.fill(glass);
  if (lit > 0) { ctx.fillStyle = '#fff3c4'; ctx.fill(ellipse(0, 130 - Math.sin(t * 12) * 3, 14 * lit, 26 * lit)); ctx.fillStyle = '#ffb84d'; ctx.fill(ellipse(0, 138, 8 * lit, 14 * lit)); }
  ctx.lineWidth = 5; ctx.strokeStyle = OUT; ctx.stroke(glass);
  line(ctx, [[-16, 60], [-16, 190]], 5, '#b8862a'); line(ctx, [[16, 60], [16, 190]], 5, '#b8862a');
  tone(ctx, rrect(-64, 186, 128, 34, 10), '#e0ad44', '#b8862a', 0, -6, 5);
  ctx.restore();
}

// ---------------------------------------------------------------- BRICIOLA (gatta grigia)
/** p: { t, blink, look, hiss (0..1), run (fase), flip, tail } */
/** Fuffi (serie "Il giorno che non voleva arrivare"): gatto grigio, pancia chiara, occhi verdi, coda lunga, niente collare */
export const FUFFI = { pal: { eye: '#86dd5c', light: '#eeeaf4' }, noCollar: true, tailLen: 1.4 };
/** cuore pieno (centro in x,y, larghezza ~2r) */
export function heartPath(ctx, x, y, r, col, lw = 5, stroke = OUT) {
  const p = new Path2D(); p.moveTo(x, y + r * 0.95); p.bezierCurveTo(x - r * 1.5, y + r * 0.05, x - r * 1.05, y - r * 1.15, x, y - r * 0.45);
  p.bezierCurveTo(x + r * 1.05, y - r * 1.15, x + r * 1.5, y + r * 0.05, x, y + r * 0.95); p.closePath();
  flat(ctx, p, col, lw, stroke); return p;
}
/**
 * p: { t, flip, run, hiss, tilt, blink, look, pal, noCollar, tailLen, wag (0..1 coda agitata), mouth (0..1 parla), halfEye (0..1 occhio socchiuso) }
 */
export function drawCat(ctx, x, y, sc, p = {}) {
  const P = { ...PAL.cat, ...(p.pal || {}) }, t = p.t || 0, hiss = p.hiss || 0, wag = p.wag || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc * (p.flip ? -1 : 1), sc);
  const running = p.run !== undefined && !Number.isNaN(p.run);
  ctx.fillStyle = 'rgba(20,10,40,0.22)'; ctx.fill(ellipse(0, -4, 110, 18));
  if (running) {
    // corsa di profilo: corpo allungato, zampe che si alternano
    const ph = p.run * TAU, hop = -Math.abs(Math.sin(ph)) * 30;
    ctx.translate(0, hop);
    ctx.save(); ctx.translate(-110, -90); ctx.rotate(-0.6 + Math.sin(ph) * 0.3); tone(ctx, limb(0, 0, -20, -110, 30), P.fur, P.furS, 4, 0, 5.5); ctx.restore();
    for (const [lx, o] of [[-70, 0], [-40, 1.5], [50, 0.8], [80, 2.3]]) { const a = Math.sin(ph + o) * 0.7; tone(ctx, limb(lx, -60, lx + Math.sin(a) * 40, -10 + Math.cos(a) * -4, 26), P.furS, '#5f6476', 0, 0, 5); }
    tone(ctx, ellipse(0, -80, 125, 52), P.fur, P.furS, 0, -10, 6);
    tone(ctx, circle(120, -120, 58), P.fur, P.furS, 6, 6, 6);
    for (const s of [-1, 1]) tone(ctx, blob([[100 + s * 26, -160], [110 + s * 40, -210], [128 + s * 14, -168]], 0.2), P.fur, P.furS, 0, 0, 5);
    flat(ctx, ellipse(140, -128, 10, 13), P.eye, 4); flat(ctx, ellipse(142, -128, 3, 9), OUT, 0);
    flat(ctx, ellipse(176, -112, 7, 5), P.nose, 0);
    ctx.restore(); return;
  }
  // coda
  const tailUp = hiss;
  const tT = p.tailT ?? t; ctx.save(); ctx.translate(70, -60); ctx.rotate(-0.4 - tailUp * 0.5 + (p.tailRot || 0) + Math.sin(tT * (2 + hiss * 10 + wag * 9)) * (0.15 + wag * 0.3) * (1 - hiss * 0.7)); ctx.scale(1, p.tailLen || 1);
  const tail = blob([[-8, 0], [10, 0], [26, -70], [14, -150], [-6, -160 - hiss * 20], [-4, -70]], 0.7);
  tone(ctx, hiss ? fluffy(8, -80, 22 + hiss * 10, 90, 8, 0.15 * hiss + 0.02) : tail, P.fur, P.furS, 6, 0, 5.5);
  ctx.restore();
  // corpo seduto (schiena inarcata se soffia)
  const body = hiss > 0.05 ? fluffy(0, -100 - hiss * 20, 92, 86 + hiss * 10, 10, 0.06 + hiss * 0.1, t * 8) : ellipse(0, -96, 90, 92);
  tone(ctx, body, P.fur, P.furS, 16, 6, 6);
  if (p.heart) heartPath(ctx, 0, -96, 34, P.light, 0);   // macchia bianca a forma di cuore sul petto (Fuffi)
  else flat(ctx, blob([[-30, -150], [30, -150], [40, -60], [0, -30], [-40, -60]], 0.8), P.light, 0);  // macchia bianca sul petto
  for (const s of [-1, 1]) { tone(ctx, rrect(s * 34 - 20, -80, 40, 80, 20), P.fur, P.furS, s * 4, 0, 5.5); flat(ctx, ellipse(s * 34, -6, 22, 12), P.light, 4.5); }
  // testa
  ctx.save(); ctx.translate(0, -200 - hiss * 20 + Math.sin(t * 2.4) * 2); ctx.rotate(p.tilt || 0);
  for (const s of [-1, 1]) {
    ctx.save(); ctx.translate(s * 52, -46 + (p.earsDown || 0) * 14); ctx.rotate(s * (0.15 + hiss * 0.9 + (p.earsDown || 0) * 1.05));
    if (p.notch && s === 1) tone(ctx, blob([[-28, 20], [6, -56], [16, -34], [0, -24], [22, -4], [28, 20]], 0.05), P.fur, P.furS, 0, 0, 5.5);   // tacca sull'orecchio destro
    else tone(ctx, blob([[-28, 20], [s * 6, -56], [28, 20]], 0.25), P.fur, P.furS, 0, 0, 5.5);
    flat(ctx, blob([[-14, 12], [s * 4, -34], [14, 12]], 0.25), '#ffc2cf', 0);
    ctx.restore();
  }
  tone(ctx, ellipse(0, 0, 92, 78), P.fur, P.furS, 10, 8, 6);
  // strisce sulla fronte
  for (const dx of [-18, 0, 18]) line(ctx, [[dx, -76], [dx * 0.8, -50]], 6, P.furS);
  flat(ctx, ellipse(0, 30, 40, 28), P.light, 0);
  const blink = clamp(p.blink || 0), lk = p.look || [0, 0];
  for (const s of [-1, 1]) {
    const ex = s * 38, ey = -4;
    if (blink > 0.85) { curve(ctx, ex - 16, ey, ex, ey + 10, ex + 16, ey, 5); continue; }
    const half = s === 1 ? (p.halfEye || 0) : 0;
    const ry = 22 * (1 - blink) * (1 - hiss * 0.25) * (1 - half * 0.55);
    const e = ellipse(ex, ey + half * 6, 21, ry); flat(ctx, e, P.eye, 5);
    ctx.save(); ctx.clip(e); flat(ctx, ellipse(ex + lk[0] * 6, ey, 4 + (1 - hiss) * 4, ry), OUT, 0); ctx.fillStyle = '#fff'; ctx.fill(circle(ex - 6, ey - 8, 5)); ctx.restore();
    if (hiss > 0.3) line(ctx, [[ex - s * 22, ey - 26], [ex + s * 14, ey - 18]], 5);   // sopracciglio arrabbiato
    if (half > 0.05) line(ctx, [[ex - 24, ey - 6 + half * 4], [ex + 24, ey - 10 + half * 4]], 6, P.furS), line(ctx, [[ex - 24, ey - 4 + half * 4], [ex + 24, ey - 8 + half * 4]], 4);   // palpebra socchiusa
  }
  flat(ctx, blob([[-10, 18], [10, 18], [0, 28]], 0.4), P.nose, 4);
  if (hiss > 0.2) {
    const m = blob([[-22, 34], [22, 34], [14, 34 + 30 * hiss], [-14, 34 + 30 * hiss]], 0.6);
    flat(ctx, m, '#7a2a3a', 4); flat(ctx, blob([[-14, 35], [-8, 35], [-11, 46]], 0.1), '#fff', 0); flat(ctx, blob([[8, 35], [14, 35], [11, 46]], 0.1), '#fff', 0);
  } else {
    const m = clamp(p.mouth || 0);
    if (m > 0.05) { flat(ctx, ellipse(0, 44 + m * 6, 13 + m * 5, 5 + m * 15), '#7a2a3a', 4); ctx.fillStyle = '#ff8fa3'; ctx.fill(ellipse(0, 50 + m * 12, 8 + m * 3, 3 + m * 5)); }
    curve(ctx, -16, 34, -8, 42, 0, 32, 4); curve(ctx, 0, 32, 8, 42, 16, 34, 4);
  }
  for (const s of [-1, 1]) for (const k of [-1, 1]) line(ctx, [[s * 34, 28 + k * 6], [s * (90 + hiss * 10), 20 + k * 14]], 3);
  ctx.restore();
  // collare con campanellino
  if (p.charm) {   // collare marrone con il Cuore d'Oro appeso (1975)
    tone(ctx, blob([[-60, -150], [0, -136], [60, -150], [62, -134], [0, -118], [-62, -134]], 0.6), '#8a4a2a', '#6a3418', 0, -6, 5);
    ctx.save(); ctx.translate(0, -112); ctx.rotate(Math.sin(t * 4) * 0.12); line(ctx, [[0, -6], [0, 8]], 4, '#e0a020'); p.charm(ctx, 0, 30, 0.42, t); ctx.restore();
  }
  if (!p.noCollar) {
  tone(ctx, blob([[-60, -150], [0, -136], [60, -150], [62, -134], [0, -118], [-62, -134]], 0.6), P.collar, P.collarS || '#d63f50', 0, -6, 5);
  ctx.save(); ctx.translate(0, -116); ctx.rotate(Math.sin(t * (6 + hiss * 30)) * (0.2 + hiss * 0.4)); flat(ctx, circle(0, 14, 15), P.bell, 4.5); line(ctx, [[-8, 16], [8, 16]], 3); ctx.restore();
  }
  ctx.restore();
}
