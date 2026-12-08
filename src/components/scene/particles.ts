/**
 * The particle entity's shapes (both share the same particle index), ported
 * from the 3D prologue (ugsot-web/src/components/scene/shapes.ts):
 *
 *  pos0  – the orbit ring the hero opens on (xy plane, tilted in the shader)
 *  pos1  – a sparse dotted sphere (vec4, w = 1 for the ~520 particles that
 *          draw a dot); the hero holds the ring part-way toward it, which is
 *          what reads as the swirling cloud
 */

type V3 = [number, number, number];

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** approx. world-space size of the sphere, for fitting it to the screen */
export const SPHERE_SIZE = 4.2;
export const ORBIT_RADIUS = 2.0;

export function buildParticles(count: number) {
  const rand = mulberry32(2027);
  const gauss = () => {
    let u = 0;
    while (u === 0) u = rand();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
  };
  const dir = (): V3 => {
    const x = gauss(), y = gauss(), z = gauss();
    const l = Math.hypot(x, y, z) || 1;
    return [x / l, y / l, z / l];
  };

  const pos0 = new Float32Array(count * 3);
  const orbit = new Float32Array(count);
  const pos1 = new Float32Array(count * 4);
  const chaos = new Float32Array(count * 3);
  const random = new Float32Array(count * 4);

  /* ------------------------------------------------ the sphere (Fibonacci lattice) */
  const GLOBE_DOTS = Math.min(count, 520);
  const GLOBE_R = 2.0;
  const golden = Math.PI * (3 - Math.sqrt(5));
  const globePoint = (k: number): V3 => {
    const y = 1 - (k / (GLOBE_DOTS - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const t = golden * k;
    return [Math.cos(t) * r * GLOBE_R, y * GLOBE_R, Math.sin(t) * r * GLOBE_R];
  };

  const R = ORBIT_RADIUS;
  for (let i = 0; i < count; i++) {
    const i3 = i * 3, i4 = i * 4;

    /* ---------- 0 · orbit ring. type: 0 band · 1 arc · 3 outer spray · 4 dust */
    {
      const r = rand();
      let x = 0, y = 0, z = 0, type = 0;
      if (r < 0.5) {
        // a thick, dense band with a ragged edge
        const a = rand() * Math.PI * 2;
        const rr = R + gauss() * 0.055 + (rand() < 0.15 ? gauss() * 0.1 : 0);
        x = Math.cos(a) * rr; y = Math.sin(a) * rr; z = gauss() * 0.04;
      } else if (r < 0.555) {
        // green arc riding the inside of the band, top-right
        const a = 0.15 + rand() * 1.25;
        const rr = R - 0.08 + gauss() * 0.035;
        x = Math.cos(a) * rr; y = Math.sin(a) * rr; z = gauss() * 0.03;
        type = 1;
      } else if (r < 0.96) {
        // two diffuse sprays: upper-left and right / lower-right
        let a = 0;
        for (;;) {
          a = rand() * Math.PI * 2;
          const w =
            Math.pow(Math.max(Math.cos(a - 2.6), 0), 3.0) +
            Math.pow(Math.max(Math.cos(a + 0.28), 0), 2.2) * 1.15;
          if (rand() < w * 0.95 + 0.008) break;
        }
        const rr = R * (1.12 + Math.abs(gauss()) * 0.42);
        x = Math.cos(a) * rr; y = Math.sin(a) * rr; z = gauss() * 0.3;
        type = 3;
      } else {
        x = (rand() * 2 - 1) * 4.2; y = (rand() * 2 - 1) * 3.2; z = -0.5 - rand() * 2;
        type = 4;
      }
      pos0.set([x, y, z], i3);
      orbit[i] = type;
    }

    /* ---------- 1 · sphere */
    {
      const p = globePoint(i % GLOBE_DOTS);
      pos1.set([p[0], p[1], p[2], i < GLOBE_DOTS ? 1 : 0], i4);
    }

    /* ---------- chaos (where each dot starts before the ring gathers) + random */
    const d = dir();
    const k = 5 + rand() * 10;
    chaos.set([d[0] * k, d[1] * k, d[2] * k], i3);
    random.set([rand(), rand(), rand(), rand()], i4);
  }

  return { count, pos0, orbit, pos1, chaos, random };
}

/** Background dust drifting behind everything. */
export function buildDust(count: number) {
  const rand = mulberry32(7);
  const pos = new Float32Array(count * 3);
  const rnd = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    pos.set([(rand() * 2 - 1) * 14, (rand() * 2 - 1) * 9, -3 - rand() * 12], i * 3);
    rnd[i] = rand();
  }
  return { pos, rnd };
}
