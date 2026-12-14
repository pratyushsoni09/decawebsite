// Christmas background, drawn on the same canvas as the glass shards: a winter night (lib/scene.js),
// one large tree (lib/tree.js), falling snow and a few big flakes. Snow drifts sideways in a slow wind; some of it lands on the branches, slides
// outwards and drops off the edge. Like the shards, it moves with the mouse and with scrolling.
import { rm, routeKey } from "./runtime.js";
import { createScene } from "./scene.js";
import { plant } from "./tree.js";

const TAU = Math.PI * 2;

export function startSnow(cv) {
  const c = cv.getContext("2d"), R = Math.random, scene = createScene();
  let W, H, d, vw = 0, snow = [], tree, t = 0, ly = scrollY, sv = 0, mx = 0, my = 0, tx = 0, ty = 0, raf = 0, fade = 1, last = 0, step = 1; // step: 1 at 60 frames a second, so speed is the same on any screen

  const make = (flake) => {
    const z = .25 + R() * .75;
    return { flake, z, on: null, push: 0, x: R(), y: R(), p: R() * TAU, vr: (R() - .5) * .006, vy: (.0005 + .0009 * z) * (flake ? .6 : 1), r: flake ? 7 + 15 * z : .6 + 1.7 * z };
  };

  function dot(o, x, y) {
    c.fillStyle = `rgba(255,255,255,${(.15 + .55 * o.z).toFixed(3)})`;
    c.beginPath();
    c.arc(x, y, o.r * d, 0, TAU);
    c.fill();
  }

  function flake(o, x, y) {
    const r = o.r * d;
    c.save();
    c.translate(x, y);
    c.rotate(o.p + t * o.vr * 60);
    c.strokeStyle = `rgba(242,240,234,${(.1 + .38 * o.z).toFixed(3)})`;
    c.lineWidth = d * (.7 + .6 * o.z);
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      c.rotate(TAU / 6);
      c.moveTo(0, 0);
      c.lineTo(0, r);
      for (const [at, len] of [[.45, .26], [.72, .2]]) {
        c.moveTo(-r * len, r * (at + len));
        c.lineTo(0, r * at);
        c.lineTo(r * len, r * (at + len));
      }
    }
    c.stroke();
    c.restore();
  }

  function glow(x, y, r, a) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(255,226,176,${a})`);
    g.addColorStop(1, "rgba(255,226,176,0)");
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }

  /* A quarter of new flakes start above the tree, so there is always snow landing on it. */
  const startX = (o) => {
    return o.flake || R() > .25 ? R() : (tree.x + (R() - .5) * .7 * tree.h) / vw;
  };

  function draw() {
    c.clearRect(0, 0, W, H);
    mx += (tx - mx) * .04;
    my += (ty - my) * .04;
    glow(W * .02, H * .52, H * .7, .07);
    glow(W * .99, H * .3, H * .5, .05);
    const ox = mx * 16 * d, depth = rm ? 1 : Math.min(1, .5 + t / 60);
    const k = tree.h * d, X0 = tree.x * d + ox, Y0 = H * .982 - k;
    // Clear at the top of Home, where the layout leaves room for it; quieter wherever text runs over it
    const want = routeKey() === "home" ? 1 - .7 * Math.min(1, scrollY / (innerHeight * .7)) : .3;
    fade = rm ? want : fade + (want - fade) * .08;
    scene.draw(c, W, H, d, t, fade, rm);
    tree.draw(c, X0, Y0, d, depth, t, fade);

    const wind = .00022 + .0005 * Math.sin(t * .23) + .00025 * Math.sin(t * .61 + 1);
    for (const o of snow) {
      const sx = Math.sin(t * .6 + o.p) * .012 * W + mx * 60 * o.z * d, sy = my * 40 * o.z * d;
      if (o.on) {
        // Resting on a branch: slide outwards, then fall off the edge with a sideways push
        const spot = o.on;
        spot.t += (.0022 + .0025 * spot.t) * step;
        const [u, v] = tree.at(spot), x = X0 + u * k, y = Y0 + v * k;
        dot(o, x, y);
        if (spot.t >= 1) { o.on = null; o.x = (x - sx) / W; o.y = (y - sy) / H; o.push = spot.side * .0011; }
        continue;
      }
      const y0 = o.y * H + sy;
      if (!rm) {
        o.y += o.vy * step - sv * .00018 * o.z;
        o.x += (wind * o.z + o.push) * step;
        o.push *= .97 ** step;
      }
      if (o.y > 1.06) { o.y = -.06; o.x = startX(o); }
      if (o.y < -.06) { o.y = 1.06; o.x = R(); }
      if (o.x > 1.06) o.x = -.06;
      if (o.x < -.06) o.x = 1.06;
      const x = o.x * W + sx, y = o.y * H + sy;
      if (!o.flake && !rm && y > y0) {
        const spot = tree.land((x - X0) / k, (y0 - Y0) / k, (y - Y0) / k);
        if (spot && R() < .6) o.on = spot;
      }
      (o.flake ? flake : dot)(o, x, y);
    }
  }

  function size() {
    d = Math.min(devicePixelRatio || 1, 1.5);
    W = cv.width = innerWidth * d;
    H = cv.height = innerHeight * d;
    cv.style.width = innerWidth + "px";
    cv.style.height = innerHeight + "px";
    // Phones resize on every address-bar change; only reseed when the width really changed.
    if (vw !== innerWidth) {
      vw = innerWidth;
      const small = vw < 700;
      tree = plant(document.documentElement.clientWidth, innerHeight);
      snow = [...Array(small ? 70 : 190)].map(() => make(false)).concat([...Array(small ? 7 : 18)].map(() => make(true)));
    }
    draw();
  }

  const onMove = (e) => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; };
  function frame(now) {
    step = last ? Math.min(3, (now - last) / 16.67) : 1;
    last = now;
    sv = sv * .9 + (scrollY - ly) * .1;
    ly = scrollY;
    t += .016 * step;
    draw();
    raf = requestAnimationFrame(frame);
  }

  size();
  addEventListener("resize", size);
  if (!rm) {
    addEventListener("mousemove", onMove, { passive: true });
    raf = requestAnimationFrame(frame);
  }
  return () => {
    cancelAnimationFrame(raf);
    removeEventListener("resize", size);
    removeEventListener("mousemove", onMove);
  };
}
