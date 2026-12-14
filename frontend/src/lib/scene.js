// The winter night behind the Christmas tree (lib/snow.js): a moon, snowy hills with a small
// village, and a sleigh that crosses the sky now and then. Hills and village are drawn once into a
// sprite; the moon and sleigh are light enough to draw every frame.
const TAU = Math.PI * 2;

const far = (x) => Math.sin(x * 2.1 + .6) * .012 + Math.sin(x * 5.3) * .005;
const near = (x) => Math.sin(x * 2.7 + 2.4) * .012 + Math.sin(x * 6.1 + 1) * .003;

function hill(g, W, H, level, wave, fill) {
  g.beginPath();
  g.moveTo(0, H);
  for (let i = 0; i <= 60; i++) g.lineTo(i / 60 * W, H - (level + wave(i / 60 * W / H)) * H);
  g.lineTo(W, H);
  g.closePath();
  g.fillStyle = fill;
  g.fill();
}

function house(g, x, y, s, chimney) {
  g.fillStyle = "#33343b";
  g.fillRect(x - s * .5, y - s * .62, s, s * .75);
  if (chimney) { g.fillStyle = "#4a4b53"; g.fillRect(x + s * .2, y - s * 1.1, s * .15, s * .4); g.fillStyle = "#f4f6f8"; g.fillRect(x + s * .17, y - s * 1.14, s * .21, s * .07); }
  g.fillStyle = "#f4f6f8";
  g.beginPath();
  g.moveTo(x - s * .66, y - s * .56);
  g.lineTo(x, y - s * 1.14);
  g.lineTo(x + s * .66, y - s * .56);
  g.quadraticCurveTo(x + s * .5, y - s * .46, x + s * .34, y - s * .56);
  g.quadraticCurveTo(x, y - s * .44, x - s * .34, y - s * .56);
  g.quadraticCurveTo(x - s * .5, y - s * .46, x - s * .66, y - s * .56);
  g.fill();
  for (const u of [-.26, .12]) {
    g.fillStyle = "rgba(255,205,110,.25)";
    g.fillRect(x + s * (u - .05), y - s * .43, s * .26, s * .31);
    g.fillStyle = "#ffd588";
    g.fillRect(x + s * u, y - s * .38, s * .16, s * .21);
  }
}

function fir(g, x, y, s) {
  for (const [a, b, w] of [[.35, 1, .3], [.12, .7, .24], [-.1, .4, .17]]) {
    g.beginPath();
    g.moveTo(x, y - s * (1 - a));
    g.lineTo(x + s * w, y - s * (1 - b));
    g.lineTo(x - s * w, y - s * (1 - b));
    g.closePath();
    g.fillStyle = "#7d8089";
    g.fill();
    g.strokeStyle = "#eef1f4";
    g.lineWidth = s * .035;
    g.beginPath();
    g.moveTo(x - s * w, y - s * (1 - b));
    g.lineTo(x, y - s * (1 - a));
    g.lineTo(x + s * w, y - s * (1 - b));
    g.stroke();
  }
}

function deer(c, x, y, k) {
  c.save();
  c.translate(x, y);
  c.lineCap = c.lineJoin = "round";
  c.beginPath(); c.ellipse(0, 0, 9, 4, -.08, 0, TAU); c.fill();
  c.lineWidth = 3.4;
  c.beginPath(); c.moveTo(6.5, -1.5); c.lineTo(10.5, -8.5); c.stroke();
  c.beginPath(); c.ellipse(13, -9.8, 3.4, 1.9, .35, 0, TAU); c.fill();
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(11, -11); c.lineTo(8.5, -17); c.moveTo(9.7, -14); c.lineTo(6.2, -15.5);
  c.moveTo(11.6, -11); c.lineTo(12.6, -17.5); c.moveTo(12, -14.2); c.lineTo(15.4, -16.6);
  c.stroke();
  c.lineWidth = 1.5;
  const g = Math.sin(k) * 2.4;
  c.beginPath();
  c.moveTo(6, 2); c.lineTo(11 + g, 6); c.lineTo(15 + g, 4);
  c.moveTo(5, 2); c.lineTo(8 - g, 7.5); c.lineTo(11.5 - g, 8.5);
  c.moveTo(-6, 2); c.lineTo(-10 - g, 6.5); c.lineTo(-14 - g, 6);
  c.moveTo(-5, 2); c.lineTo(-7 + g, 8); c.lineTo(-10.5 + g, 10);
  c.stroke();
  c.beginPath(); c.arc(-9.4, -2, 1.5, 0, TAU); c.fill();
  c.restore();
}

function sleigh(c, x, y, s, tilt, time) {
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  c.scale(s, s);
  c.fillStyle = c.strokeStyle = "#f0d9a4";
  c.lineCap = c.lineJoin = "round";
  // reins, then the team
  c.lineWidth = .6;
  c.beginPath(); c.moveTo(-31, -6); c.quadraticCurveTo(-10, 0, 4, -3); c.lineTo(60, -4); c.stroke();
  [2, 30, 58].forEach((dx, i) => deer(c, dx, Math.sin(time * 3 + i) * .8, time * 7 + i * 1.3));
  // sleigh and runner
  c.beginPath();
  c.moveTo(-60, -12); c.bezierCurveTo(-60, 4, -54, 8, -46, 8); c.lineTo(-28, 8);
  c.bezierCurveTo(-20, 8, -18, 2, -17, -5); c.bezierCurveTo(-21, -1, -25, 0, -31, 0); c.bezierCurveTo(-45, 0, -52, -3, -55, -13);
  c.closePath(); c.fill();
  c.lineWidth = 1.4;
  c.beginPath(); c.moveTo(-60, 13); c.lineTo(-24, 13); c.quadraticCurveTo(-14, 13, -14, 6); c.moveTo(-48, 8); c.lineTo(-49, 13); c.moveTo(-31, 8); c.lineTo(-30, 13); c.stroke();
  // sack, driver and hat
  c.beginPath(); c.arc(-47, -7, 7.2, 0, TAU); c.fill();
  c.beginPath(); c.ellipse(-34, -5, 5.6, 7, 0, 0, TAU); c.fill();
  c.beginPath(); c.arc(-32.5, -14.5, 3.5, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(-36, -15.5); c.lineTo(-29.5, -17); c.lineTo(-37.5, -22.5); c.closePath(); c.fill();
  c.beginPath(); c.arc(-38, -22, 1.4, 0, TAU); c.fill();
  c.restore();
}

export function createScene() {
  const land = document.createElement("canvas");
  let key = "";

  function paint(W, H, d) {
    key = W + "x" + H;
    land.width = W;
    land.height = Math.ceil(H * .2);
    const g = land.getContext("2d");
    g.translate(0, land.height - H);
    hill(g, W, H, .078, far, "#3b3d45");
    const s = Math.min(H * .04, W * .075), spots = W > 900 * d ? [.035, .085, .128, .19, .245, .93, .972] : [.07, .2, .33, .92];
    spots.forEach((u, i) => {
      const x = u * W, y = H - (.078 + far(x / H)) * H + s * .1;
      fir(g, x + s * 1.05, y + s * .12, s * (1.05 + .25 * (i % 2)));
      house(g, x, y, s * (.85 + .2 * ((i * 7) % 3) / 2), i % 2 === 0);
    });
    const snow = g.createLinearGradient(0, H * .94, 0, H);
    snow.addColorStop(0, "#dfe3e9");
    snow.addColorStop(1, "#8f949e");
    hill(g, W, H, .042, near, snow);
  }

  return {
    draw(c, W, H, d, time, fade, still) {
      if (key !== W + "x" + H) paint(W, H, d);
      const small = W < 700 * d, mx = W * (small ? .84 : .7), my = H * (small ? .2 : .18), r = small ? 24 * d : Math.min(44 * d, W * .031);
      c.globalAlpha = fade;
      const halo = c.createRadialGradient(mx, my, r * .8, mx, my, r * 4.2);
      halo.addColorStop(0, "rgba(255,240,208,.24)");
      halo.addColorStop(1, "rgba(255,240,208,0)");
      c.fillStyle = halo;
      c.fillRect(mx - r * 4.2, my - r * 4.2, r * 8.4, r * 8.4);
      c.fillStyle = "#f3ead2";
      c.beginPath(); c.arc(mx, my, r, 0, TAU); c.fill();
      c.fillStyle = "rgba(168,154,120,.22)";
      for (const [u, v, q] of [[-.35, -.25, .2], [.3, -.42, .12], [.22, .2, .26], [-.3, .42, .13]]) { c.beginPath(); c.arc(mx + u * r, my + v * r, q * r, 0, TAU); c.fill(); }
      c.drawImage(land, 0, H - land.height);

      // One crossing every 30 seconds; parked beside the moon when motion is reduced
      const p = still ? .5 : ((time + 4) % 30) / 17;
      // Phones: a flatter path between the greeting and the headline
      const path = small ? (q) => Math.max(H * .19, 156 * d) + 8 * d * (1 - Math.sin(q * Math.PI)) : (q) => H * (.27 - .11 * Math.sin(q * Math.PI));
      if (p < 1) {
        const x = W * (-.15 + 1.3 * p), y = path(p), s = (small ? .62 : 1.05) * d;
        for (let i = 1; i < 12; i++) {
          c.fillStyle = `rgba(255,217,138,${(.5 * (1 - i / 12)).toFixed(2)})`;
          const tx = x - (62 + i * 9) * s, q = (tx / W + .15) / 1.3;
          c.beginPath(); c.arc(tx, path(q) + Math.sin(i * 2.4 + time * 2) * 5 * s, (1.7 - i * .1) * s, 0, TAU); c.fill();
        }
        sleigh(c, x, y, s, (small ? -.04 : -.14) * Math.cos(p * Math.PI), time);
      }
      c.globalAlpha = 1;
    },
  };
}
