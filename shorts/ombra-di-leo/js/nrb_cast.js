// NON RISPONDERE AL BUIO — personaggi (identici in tutti gli episodi)
//  ALEX  felpa rossa con cappuccio, jeans blu, scarpe bianche, capelli castani spettinati, orologio nero al polso SINISTRO
//  MIA   bomber verde, capelli neri con coda e elastico giallo, occhiali tondi, spilla a stella dorata sul petto a SINISTRA
//  LEO   felpa grigia con riga arancione, berretto arancione con toppa (smile) a SINISTRA, pantaloni cargo, zaino blu
//  Le copie dell'Imitatore (ECHI) sono speculari: orologio a destra, spilla a destra, toppa a destra.
import { THREE, avatar, box, cyl, mat, canvasTex } from './nrb_engine.js';

const HAIR_A = 0x4a2c1a, HAIR_M = 0x141216, HAIR_MOM = 0xc9a45c, HAIR_DOC = 0x9a9a98;

export function makeAlex(echo = false) {
  return avatar({
    seed: 1, skin: 0xf0c6a0, shirt: 0xb3262e, pants: 0x27324a, shoes: 0xe9e9e4, eye: '#5a3a22', brow: '#3a2414', watch: echo ? 'R' : 'L',
    hair(h) {
      const m = mat(HAIR_A, { r: 0.8 });
      box(1.38, 0.34, 1.28, m, 0, 1.24, -0.02, h, { round: 0.14 });
      box(1.4, 0.7, 0.36, m, 0, 0.98, -0.48, h, { round: 0.12 });
      for (const [x, z, ry, rz, s] of [[-0.4, 0.42, 0.3, 0.35, 1], [0.05, 0.5, -0.2, -0.2, 1.1], [0.45, 0.4, 0.2, -0.45, 0.9], [-0.2, 0.0, 0.5, 0.25, 1], [0.3, -0.25, -0.4, -0.3, 1]])
        box(0.45 * s, 0.32, 0.5, m, x, 1.38, z, h, { round: 0.1, rot: [0.2, ry, rz] });
      for (const s of [1, -1]) box(0.14, 0.5, 0.7, m, s * 0.66, 0.98, -0.12, h, { round: 0.06 });
    },
    torsoExtra(t) {
      const dk = mat(0x8e1c22, { r: 0.9 });
      box(1.3, 0.55, 0.08, dk, 0, 0.45, 0.51, t, { round: 0.04 });
      for (const s of [1, -1]) box(0.07, 0.55, 0.05, mat(0xf2f2f2), s * 0.24, 1.6, 0.53, t);
      box(1.5, 0.55, 0.55, dk, 0, 1.95, -0.42, t, { round: 0.2 });
    },
  });
}

export function makeMia(echo = false) {
  return avatar({
    seed: 2, skin: 0xd8a27a, shirt: 0x2f5d3a, pants: 0x1b1c22, shoes: 0x2a2a2e, eye: '#2d5a3c', brow: '#141216', glasses: true, lashes: true,
    hair(h) {
      const m = mat(HAIR_M, { r: 0.65 });
      box(1.38, 0.36, 1.28, m, 0, 1.23, -0.02, h, { round: 0.16 });
      box(1.38, 1.0, 0.4, m, 0, 0.86, -0.46, h, { round: 0.14 });
      for (const s of [1, -1]) box(0.16, 0.72, 0.9, m, s * 0.67, 0.92, -0.05, h, { round: 0.07 });
      box(1.2, 0.18, 0.2, m, 0, 1.18, 0.55, h, { round: 0.08, rot: [0, 0, 0.08] });
      const pt = new THREE.Group(); pt.position.set(0, 1.15, -0.68); pt.rotation.x = 0.35; h.add(pt);
      cyl(0.2, 0.12, 1.3, m, 0, -0.62, 0, pt);
      const sc = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.07, 8, 16), mat(0xf2c21b, { r: 0.6 })); sc.rotation.x = Math.PI / 2; pt.add(sc);
    },
    torsoExtra(t) {
      box(2.04, 0.3, 1.04, mat(0x22442b, { r: 0.95 }), 0, 1.92, 0, t, { round: 0.08 });
      box(2.04, 0.26, 1.04, mat(0x22442b, { r: 0.95 }), 0, 0.12, 0, t, { round: 0.08 });
      box(0.06, 1.5, 0.04, mat(0x8a9a8c, { m: 0.6, r: 0.4 }), 0.12, 1.0, 0.52, t);
      const star = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 5), mat(0xe8b923, { m: 0.7, r: 0.3, e: 0x3a2a00 }));
      star.rotation.x = Math.PI / 2; star.position.set(echo ? -0.55 : 0.55, 1.5, 0.54); t.add(star);
    },
  });
}

const patchTex = (flip) => canvasTex(64, 64, (c) => {
  c.fillStyle = '#f4f1e8'; c.fillRect(0, 0, 64, 64); c.strokeStyle = '#1a1a1a'; c.lineWidth = 4; c.strokeRect(3, 3, 58, 58);
  c.fillStyle = '#1a1a1a'; c.beginPath(); c.arc(flip ? 40 : 22, 24, 5, 0, 7); c.arc(flip ? 24 : 42, 24, 5, 0, 7); c.fill();
  c.lineWidth = 5; c.beginPath(); c.arc(32, 34, 15, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  c.beginPath(); c.moveTo(flip ? 48 : 16, 12); c.lineTo(flip ? 56 : 8, 6); c.stroke();
});
// echo = copia speculare (toppa a destra) · real = il vero Leo prigioniero (sporco, senza zaino)
export function makeLeo(o = {}) {
  const echo = !!o.echo, real = !!o.real;
  const A = avatar({
    seed: 3, skin: real ? 0xdcae88 : 0xe8b48a, shirt: real ? 0x5a5e64 : 0x6b7078, pants: real ? 0x655940 : 0x7a6a4a, shoes: 0x3a3028, eye: '#3a2a1a', brow: '#5a3a1c',
    hair(h) {
      const m = mat(0xe0731c, { r: 0.95 }), band = mat(0xc4611a, { r: 0.95 });
      box(1.42, 0.66, 1.32, m, 0, 1.22, -0.02, h, { round: 0.28 });
      box(1.46, 0.3, 1.36, band, 0, 0.98, -0.02, h, { round: 0.1 });
      box(0.3, 0.34, 0.06, mat(0xffffff, { map: patchTex(echo), r: 0.8 }), echo ? -0.42 : 0.42, 1.02, 0.69, h);
      for (const s of [1, -1]) box(0.12, 0.3, 0.5, mat(0x5a3a1c), s * 0.66, 0.78, 0.0, h, { round: 0.05 });
    },
    torsoExtra(t) {
      box(2.03, 0.24, 1.03, mat(0xe0731c, { r: 0.9 }), 0, 1.38, 0, t);
      box(1.25, 0.5, 0.07, mat(0x5a5e66), 0, 0.42, 0.51, t, { round: 0.04 });
      if (!real) {
        box(1.6, 1.7, 0.65, mat(0x24345a, { r: 0.85 }), 0, 1.05, -0.84, t, { round: 0.18 });
        box(1.2, 0.6, 0.25, mat(0x1c2a4a, { r: 0.85 }), 0, 0.6, -1.25, t, { round: 0.1 });
        for (const s of [1, -1]) box(0.18, 1.6, 0.06, mat(0x1c2a4a), s * 0.62, 1.1, 0.52, t);
      }
    },
  });
  return A;
}

export function makeMom() {
  return avatar({
    seed: 4, skin: 0xe9bf9a, shirt: 0xb39b7a, pants: 0x2f2f36, shoes: 0x1e1e22, eye: '#3a4a5a', brow: '#8a6a3a', lashes: true,
    hair(h) {
      const m = mat(HAIR_MOM, { r: 0.6 });
      box(1.4, 0.38, 1.3, m, 0, 1.23, -0.02, h, { round: 0.16 });
      box(1.42, 1.0, 0.42, m, 0, 0.78, -0.46, h, { round: 0.14 });
      for (const s of [1, -1]) box(0.2, 0.95, 1.0, m, s * 0.68, 0.78, -0.05, h, { round: 0.08 });
    },
    torsoExtra(t) {
      box(2.12, 1.1, 1.12, mat(0xa38b6a, { r: 0.9 }), 0, -0.45, 0, t, { round: 0.08 });
      box(0.5, 0.9, 0.06, mat(0x8a7456), 0, 1.5, 0.53, t);
      for (let k = 0; k < 3; k++) box(0.12, 0.12, 0.05, mat(0x3a2a1a), 0.3, 1.3 - k * 0.45, 0.55, t);
    },
  });
}

export function makeDoc() {
  return avatar({
    seed: 5, skin: 0xe2b896, shirt: 0xe9e9e4, pants: 0x3a3a40, shoes: 0x1a1a1e, eye: '#3a3a3a', brow: '#6a6a68', glasses: true,
    hair(h) {
      const m = mat(HAIR_DOC, { r: 0.7 });
      box(1.38, 0.24, 1.2, m, 0, 1.22, -0.1, h, { round: 0.1 });
      box(1.4, 0.7, 0.3, m, 0, 0.95, -0.5, h, { round: 0.1 });
      for (const s of [1, -1]) box(0.14, 0.55, 0.7, m, s * 0.66, 0.85, -0.15, h, { round: 0.05 });
    },
    torsoExtra(t) {
      box(2.12, 1.2, 1.12, mat(0xe2e2dc, { r: 0.9 }), 0, -0.5, 0, t, { round: 0.08 });
      box(0.6, 1.2, 0.05, mat(0x5a6a7a), 0, 1.35, 0.52, t);
      box(0.16, 1.0, 0.06, mat(0x6a1a1a), 0, 1.3, 0.55, t);
      box(0.5, 0.25, 0.05, mat(0xffffff, { e: 0x222222 }), 0.55, 1.55, 0.53, t);
    },
  });
}
