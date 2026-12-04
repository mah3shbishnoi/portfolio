/**
 * Ink-bleed reveal mask, ported from the codemure ink-bleed shader but computed on the CPU as a
 * clip-path. No page screenshots, no WebGL: the browser's View Transitions layer supplies the
 * old/new page and we only animate the shape of the reveal.
 *
 * Ported from the shader: domain-warped fbm blob + direction-only lobes (irregular drop),
 * ridged-fbm tendrils that taper and curl, static paper-fibre jitter on the frontier, speckle
 * droplets ahead of the front, time drift so the edge boils, and the same spread curve
 * (radius 0.7x farthest corner + a late "cleanup" reach that guarantees full coverage).
 */

const TAU = Math.PI * 2;
const CELLS = 32;

// ---------- seeded tileable gradient noise (same lattice/seed as the original texture) ----------

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeGradients(rand) {
  const x = new Float32Array(CELLS * CELLS);
  const y = new Float32Array(CELLS * CELLS);
  for (let i = 0; i < x.length; i++) {
    const a = rand() * TAU;
    x[i] = Math.cos(a);
    y[i] = Math.sin(a);
  }
  return { x, y };
}

const fixedRand = mulberry32(0x1b1eed);
const G1 = makeGradients(fixedRand); // shader's gnoise()
const G2 = makeGradients(fixedRand); // shader's gnoise2() (fibres, speckles)

const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);

function gradNoise(G, x, y) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = x - xi;
  const fy = y - yi;
  const x0 = ((xi % CELLS) + CELLS) % CELLS;
  const y0 = ((yi % CELLS) + CELLS) % CELLS;
  const x1 = (x0 + 1) % CELLS;
  const y1 = (y0 + 1) % CELLS;
  const i00 = y0 * CELLS + x0;
  const i10 = y0 * CELLS + x1;
  const i01 = y1 * CELLS + x0;
  const i11 = y1 * CELLS + x1;
  const gx = G.x;
  const gy = G.y;
  const n00 = gx[i00] * fx + gy[i00] * fy;
  const n10 = gx[i10] * (fx - 1) + gy[i10] * fy;
  const n01 = gx[i01] * fx + gy[i01] * (fy - 1);
  const n11 = gx[i11] * (fx - 1) + gy[i11] * (fy - 1);
  const u = fade(fx);
  const v = fade(fy);
  const nx0 = n00 + (n10 - n00) * u;
  const nx1 = n01 + (n11 - n01) * u;
  const r = (nx0 + (nx1 - nx0) * v) * 1.45;
  return r > 1 ? 1 : r < -1 ? -1 : r;
}

const gnoise = (x, y) => gradNoise(G1, x, y);
const gnoise2 = (x, y) => gradNoise(G2, x, y);

const OA = 0.8 * 2.03;
const OB = 0.6 * 2.03;

function fbm(x, y, octaves) {
  let s = 0;
  let a = 0.5;
  for (let i = 0; i < octaves; i++) {
    s += a * gnoise(x, y);
    const nx = OA * x - OB * y + 17.13;
    const ny = OB * x + OA * y + 17.13;
    x = nx;
    y = ny;
    a *= 0.5;
  }
  return s / (1 - 0.5 ** octaves);
}

const smoothstep = (e0, e1, x) => {
  const t = Math.min(Math.max((x - e0) / (e1 - e0), 0), 1);
  return t * t * (3 - 2 * t);
};

// ---------- shape constants (from the shader) ----------

const A_LOBE = 0.22;
const A_BLOB = 0.2;
const A_SUM = A_LOBE + A_BLOB;
const TENDRIL_REACH = 0.24;
const GROWTH = 0.7;
const CLEANUP_FROM = 0.45;
const CLEANUP_REACH = 0.4;
const FIBRE_PX = 2.2;
const KAPPA = 0.5523;

const f1 = (n) => n.toFixed(1);

/**
 * Builds `clip-path: path()` keyframes for the ink reveal starting at (cx, cy). Every frame has
 * the same command structure (one outline + a fixed set of droplets), so the browser can
 * interpolate between them. Pass the result to Element.animate().
 */
export function buildInkKeyframes(
  cx,
  cy,
  viewW,
  viewH,
  { steps = 40, points = 300, duration = 1.4, droplets = 28 } = {}
) {
  const maxDist =
    Math.max(
      Math.hypot(cx, cy),
      Math.hypot(viewW - cx, cy),
      Math.hypot(cx, viewH - cy),
      Math.hypot(viewW - cx, viewH - cy)
    ) + 4;
  const uRef = Math.max(viewW, viewH);

  // Per-click randomness (the shader's uSeed / uSeedRot).
  const seedX = Math.random() * 64 - 32;
  const seedY = Math.random() * 64 - 32;
  const angle = Math.random() * TAU;
  const cosA = Math.cos(angle);
  const sinA = Math.sin(angle);

  const drops = Array.from({ length: droplets }, () => ({
    theta: Math.random() * TAU,
    ahead: 5 + Math.random() * 26,
    size: 1.4 + Math.random() * 3.4,
    start: 0.1 + Math.random() * 0.6,
    life: 0.12 + Math.random() * 0.22,
  }));

  const cosT = new Float32Array(points);
  const sinT = new Float32Array(points);
  for (let i = 0; i < points; i++) {
    const theta = (i / points) * TAU;
    cosT[i] = Math.cos(theta);
    sinT[i] = Math.sin(theta);
  }
  const radii = new Float32Array(points);

  // Scratch values written by blobAt().
  let sw = 0;
  let sv = 0;
  let sBlob = 0;

  const frames = [];
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const tt = t * duration; // seconds (drives the boil)
    const progress = 1 - (1 - t) ** 3; // gsap power3.out
    const R = Math.max(progress * maxDist * GROWTH, 0.5);
    const ramp = Math.max(0, (t - CLEANUP_FROM) / (1 - CLEANUP_FROM));
    const cleanup = ramp * ramp * maxDist * CLEANUP_REACH + Math.max(0, (t - 0.97) / 0.03) * maxDist;
    const tendrilW = Math.min(Math.max(R * 0.022, 1.5), 9);

    for (let i = 0; i < points; i++) {
      const dx = cosT[i];
      const dy = sinT[i];
      const dirX = cosA * dx - sinA * dy;
      const dirY = sinA * dx + cosA * dy;

      // Direction-only lobes: lopsided even while tiny.
      const lqx = dirX * 0.9 + seedY * 0.37 + 0.06 * tt;
      const lqy = dirY * 0.9 + seedX * 0.37 + 0.06 * tt;
      const lobes = gnoise(lqx, lqy) * 0.75 + gnoise(lqx * 2.1 + 9.1, lqy * 2.1 + 9.1) * 0.25;

      // Warped blob at distance r along this ray.
      const blobAt = (r) => {
        const qx = ((dx * r) / uRef) * 2.4 + seedX;
        const qy = ((dy * r) / uRef) * 2.4 + seedY;
        sw = fbm(qx, qy + 0.31 * tt, 3);
        sv = fbm(qx + 5.2 - 0.27 * tt, qy + 1.3, 3);
        sBlob = fbm(qx + 2.3 * sw + 0.12 * tt, qy + 2.3 * sv - 0.08 * tt, 5);
        const reach = 1 + A_LOBE * 1.6 * lobes + A_BLOB * 1.5 * sBlob;
        return Math.min(Math.max(reach, 1 - A_SUM), 1 + A_SUM);
      };

      // Solve r - R*reach(r) = 0 along the ray (bisection + one secant step).
      let lo = R * (1 - A_SUM);
      let hi = R * (1 + A_SUM);
      for (let k = 0; k < 6; k++) {
        const mid = (lo + hi) / 2;
        if (mid - R * blobAt(mid) > 0) hi = mid;
        else lo = mid;
      }
      const fLo = lo - R * blobAt(lo);
      const fHi = hi - R * blobAt(hi);
      let rb = fHi - fLo !== 0 ? lo + ((hi - lo) * -fLo) / (fHi - fLo) : (lo + hi) / 2;
      rb = Math.min(Math.max(rb, lo), hi);

      // Tendrils: thin tapering filaments along the zero-lines of an fbm on the direction circle.
      const gate = smoothstep(-0.35, 0.4, fbm(dirX * 1.6 + seedX * 0.61 + 3.7, dirY * 1.6 + seedY * 0.61 + 3.7, 3));
      const lenN = gnoise(dirX * 3.1 + seedX * 0.43 + 0.1 * tt, dirY * 3.1 + seedY * 0.43 + 0.1 * tt) * 0.5 + 0.5;
      const L = TENDRIL_REACH * R * gate * (0.35 + 0.65 * lenN);
      let ext = 0;
      if (L > 1.5 && gate > 0.02) {
        for (let k = 1; k <= 3; k++) {
          const along = k / 3;
          const d = rb + L * along;
          // one polygon sample must stay visible, so never thinner than ~the sample spacing
          const width = Math.max(tendrilW * (1 - along * along) * gate, ((TAU * d) / points) * 0.6);
          const qx = ((dx * d) / uRef) * 2.4 + seedX;
          const qy = ((dy * d) / uRef) * 2.4 + seedY;
          const wx = fbm(qx, qy + 0.31 * tt, 3);
          const wy = fbm(qx + 5.2 - 0.27 * tt, qy + 1.3, 3);
          const n = fbm(
            dirX * 2.2 + (d / uRef) * 2.6 + 1.2 * wx + seedX * 1.7,
            dirY * 2.2 - (d / uRef) * 1.9 + 1.2 * wy + seedY * 1.7 + 0.18 * tt,
            4
          );
          const ridgePx = (Math.abs(n) * Math.max(d, 24)) / 4;
          const cover = Math.exp(-((ridgePx / width) ** 2));
          ext = Math.max(ext, L * along * cover);
        }
      }
      let r = rb + ext;

      // Paper fibres: static in screen space, so the frontier feathers without shimmering.
      const ex = cx + dx * r;
      const ey = cy + dy * r;
      const fqx = ex * 0.34 + seedX * 13;
      const fqy = ey * 0.34 + seedY * 13;
      const fibre =
        gnoise2(fqx, fqy) * 0.65 + gnoise2(OA * fqx - OB * fqy + 5.3, OB * fqx + OA * fqy + 5.3) * 0.35;
      r -= fibre * FIBRE_PX;

      radii[i] = Math.max(r + cleanup, 0.3);
    }

    // Outline.
    let d = '';
    for (let i = 0; i < points; i++) {
      d += `${i === 0 ? 'M' : 'L'}${f1(cx + cosT[i] * radii[i])} ${f1(cy + sinT[i] * radii[i])} `;
    }
    d += 'Z ';

    // Droplets just ahead of the front (always present so every frame has the same structure).
    for (const drop of drops) {
      const u = (t - drop.start) / drop.life;
      const idx = Math.round((drop.theta / TAU) * points) % points;
      const live = u > 0 && u < 1;
      const dist = radii[idx] + drop.ahead * (1 - 0.6 * Math.min(Math.max(u, 0), 1));
      const px = cx + Math.cos(drop.theta) * dist;
      const py = cy + Math.sin(drop.theta) * dist;
      const rad = live ? drop.size * Math.sin(Math.PI * u) : 0;
      const k = rad * KAPPA;
      d +=
        `M${f1(px + rad)} ${f1(py)} ` +
        `C${f1(px + rad)} ${f1(py + k)} ${f1(px + k)} ${f1(py + rad)} ${f1(px)} ${f1(py + rad)} ` +
        `C${f1(px - k)} ${f1(py + rad)} ${f1(px - rad)} ${f1(py + k)} ${f1(px - rad)} ${f1(py)} ` +
        `C${f1(px - rad)} ${f1(py - k)} ${f1(px - k)} ${f1(py - rad)} ${f1(px)} ${f1(py - rad)} ` +
        `C${f1(px + k)} ${f1(py - rad)} ${f1(px + rad)} ${f1(py - k)} ${f1(px + rad)} ${f1(py)} Z `;
    }

    frames.push({ clipPath: `path("${d.trim()}")`, offset: t });
  }
  return frames;
}
