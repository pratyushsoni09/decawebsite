// The large background tree for the Christmas snow (lib/snow.js). Geometry is in units of the tree's
// height: x from the trunk, y from the top. The tree and the snow resting on it are drawn once into
// a sprite; only the lights are drawn every frame.
const TAU = Math.PI * 2;
/* Tiers, top to bottom: [apex y, base y, half width] */
const TIERS = [[.05, .31, .135], [.18, .52, .2], [.35, .73, .262], [.53, .93, .32]];
/* A frosted silver fir: cool silver facets, gold garlands, gold and pearl baubles */
const SILVER = ["#63666e", "#7f828b", "#a3a6ae", "#8b8e97"];
const BULBS = ["255,217,138", "255,246,226", "255,200,104"];
const PAD = .06, HALF = .38;

const surface = ([a, b, w], u) => a + (b - a) * Math.abs(u) / w;

function bauble(g, x, y, r, gold) {
  const f = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r);
  f.addColorStop(0, gold ? "#fff0c4" : "#ffffff");
  f.addColorStop(.45, gold ? "#e3b65b" : "#e4e6ea");
  f.addColorStop(1, gold ? "#94691f" : "#9a9da6");
  g.fillStyle = f;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
}

/* x is the left edge; gifts stand on the same line as the trunk */
function gift(g, x, w, h, box, ribbon) {
  const y = 1 - h, m = x + w / 2;
  g.fillStyle = box;
  g.fillRect(x, y, w, h);
  g.fillStyle = "rgba(0,0,0,.12)";
  g.fillRect(x, y + h * .24, w, h * .05);
  g.fillStyle = ribbon;
  g.fillRect(m - w * .07, y, w * .14, h);
  for (const s of [-1, 1]) { g.beginPath(); g.ellipse(m + s * w * .13, y - .009, w * .15, .0095, s * -.4, 0, TAU); g.fill(); }
}

export function createTree({ x, h, alpha }) {
  const sprite = document.createElement("canvas"), g = sprite.getContext("2d");
  const drifts = TIERS.map(() => [-1, 1].map((side) => [...Array(44)].map((_, i) => ({ side, t: .06 + i * .0215, r: .0055 + .0065 * Math.abs(Math.sin(i * .55 + side)) }))).flat());
  const lights = TIERS.flatMap(([a, b, w], i) => [...Array(4 + i * 2)].map((_, j, all) => {
    const s = (j + .5) / all.length * 2 - 1, y = b - (b - a) * (.12 + .2 * (1 - s * s));
    return { x: s * w * .86 * (y - a) / (b - a), y: y + .012 * (j % 2), c: BULBS[(i + j) % 3], p: Math.random() * TAU };
  }));
  let scale = 0, depth = -1;

  function paint(d, k) {
    scale = h * d;
    depth = k;
    sprite.width = HALF * 2 * scale;
    sprite.height = (1 + PAD) * scale;
    g.setTransform(scale, 0, 0, scale, HALF * scale, PAD * scale);
    g.fillStyle = "#4b453f";
    g.fillRect(-.028, .9, .056, .1);
    [...TIERS.keys()].reverse().forEach((i) => {
      const [a, b, w] = TIERS[i];
      const xs = [-w, -w * .42, w * .12, w * .6, w], ys = [b - .022, b + .016, b + .024, b + .012, b - .026];
      SILVER.forEach((f, j) => {
        g.beginPath();
        g.moveTo(0, a);
        g.lineTo(xs[j], ys[j]);
        g.lineTo(xs[j + 1], ys[j + 1]);
        g.closePath();
        g.fillStyle = f;
        g.fill();
        g.strokeStyle = "rgba(242,240,234,.14)";
        g.lineWidth = .002;
        g.stroke();
      });
      // gold garland
      const l = .62, q = .86, X = (t) => w * t * .96, Y = (t) => a + (b - a) * t;
      for (const [color, width] of [["#a97c2c", .0085], ["#f0cf85", .0035]]) {
        g.strokeStyle = color;
        g.lineWidth = width;
        g.beginPath();
        g.moveTo(-X(l), Y(l));
        g.quadraticCurveTo(0, Y(q) + .045, X(q), Y(q) - .012);
        g.stroke();
      }
      g.fillStyle = "#fbfcfd";
      for (const s of drifts[i]) {
        const u = s.side * w * s.t * .95, r = s.r * k * (.55 + .6 * s.t);
        g.beginPath();
        g.arc(u, surface(TIERS[i], u) + .004, r, 0, TAU);
        g.fill();
      }
      // baubles on the branch tips
      xs.forEach((x, j) => bauble(g, x * .94, ys[j] + .004, .0125 + .003 * (j % 2), (i + j) % 2 === 0));
    });
    gift(g, -.2, .13, .075, "#f2f0ea", "#d3a245");
    gift(g, .085, .1, .1, "#d3a245", "#fff6e0");
    gift(g, -.31, .09, .055, "#3a3c44", "#e3b65b");
  }

  return {
    x, h,
    /* Where a flake falling from v0 to v1 at u meets a branch: { tier, side, t } or null */
    land(u, v0, v1) {
      for (let i = 0; i < TIERS.length; i++) {
        const T = TIERS[i];
        if (Math.abs(u) >= T[2]) continue;
        const s = surface(T, u);
        if (v0 < s && v1 >= s) return { tier: i, side: u < 0 ? -1 : 1, t: Math.abs(u) / T[2] };
        if (v1 < s) return null;
        if (v1 < T[1]) return null; // already in front of this tier
      }
      return null;
    },
    at({ tier, side, t }) {
      const T = TIERS[tier], u = side * T[2] * t;
      return [u, surface(T, u) - .004];
    },
    draw(c, ox, oy, d, k, time, fade) {
      if (scale !== h * d || Math.abs(k - depth) > .04) paint(d, k);
      c.globalAlpha = alpha * fade;
      c.drawImage(sprite, ox - HALF * scale, oy - PAD * scale);
      for (const l of lights) {
        const a = .45 + .55 * Math.sin(time * 1.6 + l.p) ** 2, X = ox + l.x * scale, Y = oy + l.y * scale;
        c.fillStyle = `rgba(${l.c},${(a * .22).toFixed(3)})`;
        c.beginPath(); c.arc(X, Y, .018 * scale, 0, TAU); c.fill();
        c.fillStyle = `rgba(${l.c},${a.toFixed(3)})`;
        c.beginPath(); c.arc(X, Y, .0062 * scale, 0, TAU); c.fill();
      }
      const sy = oy + .035 * scale, R = .042 * scale;
      c.fillStyle = "rgba(255,217,138,.16)";
      c.beginPath(); c.arc(ox, sy, R * 2.1, 0, TAU); c.fill();
      c.fillStyle = "#f3c969";
      c.beginPath();
      for (let i = 0; i < 10; i++) c.lineTo(ox + Math.sin(i * TAU / 10) * R * (i % 2 ? .45 : 1), sy - Math.cos(i * TAU / 10) * R * (i % 2 ? .45 : 1));
      c.fill();
      c.globalAlpha = 1;
    },
  };
}

/* Places the tree in the gap christmas.css opens in the hero (400px text column, 18vw gap). */
export function plant(vw, vh) {
  if (vw <= 860) return createTree({ x: vw * .9, h: Math.min(vh * .4, 380), alpha: vw < 360 ? .35 : .8 });
  const h = Math.min(vh * .76, 780);
  if (vw < 1180) return createTree({ x: vw / 2 - 60, h, alpha: .4 }); // no gap at these widths, so it stays faint behind the text
  const pad = Math.max((vw - 1160) / 2, 64), gap = Math.min(260, Math.max(200, vw * .18));
  return createTree({ x: pad + 400 + gap / 2, h, alpha: 1 });
}
