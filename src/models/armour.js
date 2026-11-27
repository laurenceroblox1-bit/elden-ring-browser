// Worn armour on the player's rig: each piece is a few chunky blocks hung on the joint it covers
// (head, torso, thighs and shins), styled by its `vis` and tinted by its `color` (data/armour.js).
// Swapped whole whenever what you wear (or wear the look of) changes. Ghosts replicate it by id.
import * as THREE from '../lib/three.js';
import { ARMOUR } from '../data/armour.js';
import { mat, mesh, box, cone, cyl, group } from './kit.js';

const shade = (hex, k) => {
  const c = new THREE.Color(hex);
  return c.multiplyScalar(k).getHex();
};

const HEAD = {
  hood(m, d) {
    const g = group();
    // Open at the front so the helm's face shows: a crown, two sides and a back, and a peak behind.
    g.add(mesh(box(0.38, 0.08, 0.38), m, { y: 0.36, z: -0.01 }));
    for (const sx of [-1, 1]) g.add(mesh(box(0.05, 0.34, 0.36), m, { x: sx * 0.175, y: 0.17, z: -0.01 }));
    g.add(mesh(box(0.36, 0.34, 0.05), m, { y: 0.17, z: -0.175 }));
    g.add(mesh(box(0.38, 0.05, 0.06), d, { y: 0.33, z: 0.17 }));
    g.add(mesh(box(0.2, 0.18, 0.1), m, { y: 0.26, z: -0.22, rx: 0.4 }));
    return g;
  },
  greathelm(m, d, trim) {
    const g = group();
    g.add(mesh(box(0.36, 0.38, 0.36), m, { y: 0.17 }));
    g.add(mesh(box(0.26, 0.03, 0.02), mat(0x111111), { y: 0.2, z: 0.185, shadow: false }));
    g.add(mesh(box(0.05, 0.16, 0.36), trim, { y: 0.4 }));
    g.add(mesh(box(0.38, 0.05, 0.38), d, { y: 0.0 }));
    return g;
  },
  mask(m, d) {
    const g = group();
    g.add(mesh(box(0.34, 0.2, 0.06), m, { y: 0.1, z: 0.17 }));
    g.add(mesh(box(0.35, 0.12, 0.34), d, { y: 0.3 }));
    return g;
  },
  hat(m, d) {
    const g = group();
    g.add(mesh(cyl(0.34, 0.34, 0.04, 8), m, { y: 0.32 }));
    g.add(mesh(cone(0.18, 0.5, 6), m, { y: 0.58, rx: -0.15, z: -0.03 }));
    g.add(mesh(cyl(0.19, 0.19, 0.06, 8), d, { y: 0.36 }));
    return g;
  },
  antlerhelm(m, d, trim) {
    const g = group();
    g.add(mesh(box(0.34, 0.08, 0.34), m, { y: 0.34 }));
    const bone = mat(0xe8dcc0);
    for (const s of [-1, 1]) {
      g.add(mesh(box(0.035, 0.26, 0.035), bone, { x: s * 0.13, y: 0.5, rz: -s * 0.45 }));
      g.add(mesh(box(0.03, 0.12, 0.03), bone, { x: s * 0.22, y: 0.58, rz: s * 0.35 }));
    }
    g.add(mesh(box(0.06, 0.06, 0.02), trim, { y: 0.36, z: 0.18, shadow: false }));
    return g;
  },
};

const CHEST = {
  leather(m, d) {
    const g = group();
    g.add(mesh(box(0.58, 0.34, 0.34), m, { y: 0.42 }));
    g.add(mesh(box(0.06, 0.34, 0.36), d, { x: 0.12, y: 0.42, rz: 0.3 }));
    g.add(mesh(box(0.5, 0.18, 0.3), m, { y: 0.18 }));
    return g;
  },
  plate(m, d, trim) {
    const g = group();
    g.add(mesh(box(0.6, 0.36, 0.36), m, { y: 0.43 }));
    g.add(mesh(box(0.4, 0.14, 0.04), d, { y: 0.4, z: 0.19 }));
    g.add(mesh(box(0.52, 0.06, 0.32), trim, { y: 0.24 }));
    for (const s of [-1, 1]) g.add(mesh(box(0.24, 0.14, 0.32), m, { x: s * 0.36, y: 0.58 }));
    return g;
  },
  robe(m, d, trim) {
    const g = group();
    g.add(mesh(box(0.58, 0.36, 0.34), m, { y: 0.42 }));
    g.add(mesh(box(0.08, 0.36, 0.02), trim, { y: 0.42, z: 0.18, shadow: false }));
    g.add(mesh(box(0.52, 0.5, 0.36), m, { y: 0.02 }));
    g.add(mesh(box(0.54, 0.05, 0.32), d, { y: 0.26 }));
    return g;
  },
  mantle(m, d, trim) {
    const g = group();
    g.add(mesh(box(0.58, 0.34, 0.34), d, { y: 0.42 }));
    for (let i = 0; i < 5; i++) {
      const a = -0.8 + i * 0.4;
      g.add(mesh(box(0.16, 0.06, 0.16), i % 2 ? trim : m, { x: Math.sin(a) * 0.3, y: 0.6, z: Math.cos(a) * 0.02 - 0.02, rz: -a * 0.5 }));
    }
    return g;
  },
};

const LEGS = {
  boots(m, d, trim, side) {
    return { knee: [mesh(box(0.2, 0.2, 0.22), m, { y: -0.34, z: 0.01 })], hip: [] };
  },
  greaves(m, d, trim, side) {
    return {
      knee: [mesh(box(0.2, 0.36, 0.22), m, { y: -0.2 }), mesh(box(0.12, 0.08, 0.06), d, { y: -0.03, z: 0.11 })],
      hip: [mesh(box(0.21, 0.3, 0.21), m, { y: -0.2 })],
    };
  },
};

// Covers what's in `ids` ({ head, chest, legs } armour ids, null = nothing) on `model`.
export function applyArmour(model, ids) {
  const key = `${ids?.head ?? ''}.${ids?.chest ?? ''}.${ids?.legs ?? ''}`;
  if (model._armourKey === key) return;
  model._armourKey = key;
  for (const o of model._armourParts ?? []) o.parent?.remove(o);
  const parts = (model._armourParts = []);
  const hang = (joint, obj) => { joint.add(obj); parts.push(obj); obj.traverse((c) => { if (c.isMesh) c.castShadow = true; }); };
  const trim = mat(0xb08d4a, { metalness: 0.6, roughness: 0.4 });
  const mats = (a) => {
    const metal = /helm|plate|greaves/.test(a.vis) ? { metalness: 0.5, roughness: 0.45 } : {};
    return [mat(a.color, metal), mat(shade(a.color, 0.65), metal), trim];
  };
  const h = ARMOUR[ids?.head];
  if (h && HEAD[h.vis]) hang(model.head, HEAD[h.vis](...mats(h)));
  const c = ARMOUR[ids?.chest];
  if (c && CHEST[c.vis]) hang(model.torso, CHEST[c.vis](...mats(c)));
  const l = ARMOUR[ids?.legs];
  if (l && LEGS[l.vis]) {
    for (const [side, leg] of [[-1, model.legR], [1, model.legL]]) {
      const p = LEGS[l.vis](...mats(l), side);
      for (const o of p.knee) hang(leg.knee, o);
      for (const o of p.hip) hang(leg.hip, o);
    }
  }
  // A helm hides the plain head's crest: hide the old helmet crest under hoods and hats.
  if (model._ornament) model._ornament.visible = !h || h.vis === 'greathelm' || h.vis === 'mask';
}

// What a piece of armour looks like lying on the ground: the piece alone, on a little stand.
export function buildArmourDisplay(id) {
  const a = ARMOUR[id];
  const g = group();
  if (!a) return g;
  const fake = { head: group(), torso: group({ y: -0.4 }), legR: { hip: group({ x: -0.1, y: 0.4 }), knee: group({ x: -0.1, y: 0.2 }) }, legL: { hip: group({ x: 0.1, y: 0.4 }), knee: group({ x: 0.1, y: 0.2 }) } };
  applyArmour(fake, { [a.slot]: id });
  g.add(fake.head, fake.torso, fake.legR.hip, fake.legR.knee, fake.legL.hip, fake.legL.knee);
  g.position.y = a.slot === 'head' ? -0.2 : 0;
  return g;
}

// A talisman on the ground: a small glinting charm.
export function buildTalismanDisplay(color = 0xd8c070) {
  const g = group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.03, 4, 10), mat(color, { metalness: 0.7, roughness: 0.3, emissive: color, emissiveIntensity: 0.4 }));
  g.add(ring);
  g.add(mesh(box(0.08, 0.08, 0.08), mat(0xb03a5a, { emissive: 0x802040, emissiveIntensity: 1 }), { y: 0.13, shadow: false }));
  return g;
}
