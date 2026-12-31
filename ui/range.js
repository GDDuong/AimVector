const canvas = $("#arena"),
  ctx = canvas.getContext("2d"),
  clamp = (x, a, b) => Math.max(a, Math.min(b, x)),
  dist = Math.hypot;
const avg = (a) => a.reduce((v, x) => v + x, 0) / Math.max(1, a.length);
let session,
  round,
  token = 0,
  W,
  H,
  F,
  started;
// Windows uses the foreground canvas for button edges and locked motion.
// Never combine its motion with the compatibility cursor samples.
const mouseEvents = [];
let inputMode = "";
async function acquire(id) {
  mouseEvents.length = 0;
  if (!linux && !session.compatibility && canvas.requestPointerLock) {
    for (const raw of [true, false]) {
      try {
        await canvas.requestPointerLock(
          raw ? { unadjustedMovement: true } : {},
        );
        if (document.pointerLockElement === canvas) {
          if (id !== token) {
            document.exitPointerLock();
            return;
          }
          inputMode = raw ? "Raw mouse" : "Pointer lock";
          return;
        }
      } catch {}
      if (id !== token) return;
    }
  }
  inputMode = linux ? "X11" : "Compatibility";
  if (!(await invoke("capture", { active: true })))
    throw Error("Mouse capture unavailable. Focus the app and retry.");
}
if (!linux) {
  document.addEventListener("pointerlockchange", () => {
    if (document.pointerLockElement === canvas) {
      if (!round || inputMode === "Compatibility") document.exitPointerLock();
    } else if (round && ["Raw mouse", "Pointer lock"].includes(inputMode))
      interrupt("Mouse released.");
  });
  canvas.addEventListener("mousemove", (e) => {
    if (
      round &&
      document.pointerLockElement === canvas &&
      inputMode !== "Compatibility"
    )
      mouseEvents.push([e.timeStamp * 1000, e.movementX, e.movementY, 0]);
  });
  for (const name of ["mousedown", "mouseup"])
    canvas.addEventListener(name, (e) => {
      if (!round || e.button !== 0) return;
      e.preventDefault();
      mouseEvents.push([
        e.timeStamp * 1000,
        0,
        0,
        name === "mousedown" ? 1 : 2,
      ]);
    });
}
function begin(
  type,
  skill = 0,
  center = p.sens,
  factor = 1.25,
  challenger = null,
) {
  if (!invoke) return showAlert("Open the desktop application to start.");
  const max =
    m === osu ? 10 : m === java ? 200 : m === 3 && p.clientOnly ? 4 : 100000;
  const values =
    challenger === null
      ? [1 / factor, 1, factor].map((k) => {
          const v =
            k === 1
              ? center
              : m === java
                ? Math.round(sliderFor(java, p, gainFor(java, p, center) * k))
                : center * k;
          if (m === osu) return clamp(+v.toFixed(2), 0.1, max);
          return Math.abs(v - p.sens) < 1e-9
            ? p.sens
            : clamp(v, m === java ? 0 : 0.00001, max);
        })
      : [challenger];
  const candidates = [...new Set([...values, p.sens])];
  if (type === "full" && candidates.length < 2)
    return showAlert("Choose a different sensitivity to compare.");
  let order = candidates.slice();
  for (let i = order.length - 1; i; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  session = {
    type,
    skill,
    candidates,
    factor,
    order: order.concat(order.slice().reverse()),
    runs: [],
    verify: [],
    paths: [],
    heat: Array(180).fill(0),
  };
  if (type === "input") return play("input", "Mouse Input Test");
  prepare(type === "full" ? "analysis" : type);
}
function prepare(kind) {
  let s = session,
    idx = s.runs.length;
  let title = {
    analysis: "Movement analysis",
    dpi: "Measure your DPI",
    train: drills[s.skill],
    test: "Blind round " + (idx + 1) + " / " + s.order.length,
    verify: "Verification " + (s.verify.length + 1) + " / 2",
  }[kind];
  let msg =
    kind === "analysis"
      ? "Move from the center dot to each target in a straight line and click. Repeat for 45 seconds."
      : kind === "dpi"
        ? "Place your mouse beside a ruler. Press Start, wait for GO, move exactly 10 cm right, then left-click without lifting."
        : "Click the circles quickly and accurately. For tracking, hold the left button while following the moving ring." +
          (isCursorMode(m) ? " Start dragging inside the ring." : "");
  if (kind === "train" && s.skill === 5)
    msg =
      "Hold left click while following a jumping target through quick strafe reversals.";
  if (kind === "train" && s.skill === 6)
    msg =
      "Click the upper marker, then flick down to the highlighted square. Repeat across the grid.";
  modal(
    title,
    msg +
      "\n\nEsc stops the round. You can retry without losing earlier rounds.",
    { Start: () => play(kind, title), Exit: () => render() },
  );
}
// Run before the countdown using the same capture and event stream as the drill.
function checkMouse(check, events) {
  const standalone = session.type === "input";
  for (const [, dx, dy, flags] of events) {
    check.x = clamp(check.x + dx, -300, 300);
    check.y = clamp(check.y + dy, -90, 90);
    check.travel += Math.hypot(dx, dy);
    if (flags & 1) {
      check.down = true;
      feedback.play("press");
    }
    if (flags & 2 && check.down) {
      check.down = false;
      check.clicks++;
      feedback.mark(check, check.x, check.y);
    }
  }
  const moved = check.travel >= 8,
    ready = moved && check.clicks > 0 && !check.down;
  if (!ready) check.since = 0;
  else check.since ||= performance.now();
  const c = ctx,
    mint = "#62f6d3";
  c.save();
  c.translate(W / 2, H / 2);
  c.textAlign = "center";
  function label(str, y, n = 16, color = "#a1afc1") {
    c.fillStyle = color;
    c.font = "600 " + n + "px Segoe UI, Arial";
    c.fillText(translateText(str), 0, y, y === 166 ? 300 : W - 32);
  }
  c.fillStyle = "#0b131e";
  c.fillRect(-W / 2, -H / 2, W, H);
  label("INPUT CHECK   /   " + inputMode, -258, 14, mint);
  label("Move your mouse and left-click", -210, 29, "white");
  label("Watch the dot move. Hold and release the left button anywhere.", -177);
  c.fillStyle = "#142332";
  c.fillRect(-332, -128, 664, 256);
  c.fillStyle = "#2a4052";
  for (let x = -300; x <= 300; x += 25)
    for (let y = -100; y <= 100; y += 25) c.fillRect(x, y, 2, 2);
  c.beginPath();
  c.arc(check.x, check.y, check.down ? 18 : 10, 0, Math.PI * 2);
  c.fillStyle = check.down ? "#ffe369" : mint;
  c.fill();
  c.translate(-158, 0);
  label(
    moved ? "Movement detected" : "Waiting for movement",
    166,
    17,
    moved ? mint : undefined,
  );
  c.translate(316, 0);
  label(
    check.down
      ? "Pressed • release now"
      : check.clicks
        ? "Clicks detected • " + check.clicks
        : "Waiting for left click",
    166,
    17,
    check.down ? "#ffe369" : check.clicks ? mint : undefined,
  );
  c.translate(-158, 0);
  label(
    standalone
      ? ready
        ? "Movement and click confirmed"
        : "Test freely • No timer or score"
      : ready
        ? "Mouse ready • starting countdown"
        : "The timer waits for both checks.",
    220,
    18,
    "white",
  );
  label(
    standalone
      ? "R to reset   •   Esc to return home"
      : !linux && inputMode !== "Compatibility"
        ? "Esc for retry or compatibility mode"
        : "Esc to retry or exit",
    262,
    14,
  );
  feedback.pulse(c, check.pulse);
  c.restore();
  return !standalone && ready && performance.now() - check.since >= 900;
}
async function play(kind, title) {
  let id = ++token,
    s = session;
  W = canvas.width = innerWidth;
  H = canvas.height = innerHeight;
  F = W / 2 / Math.tan((p.fov * Math.PI) / 360);
  let verify = kind === "verify",
    idx = verify ? s.verify.length : s.runs.length;
  round = {
    heat: Array(180).fill(0),
    kind,
    title,
    sens: verify ? s.pair[idx] : kind === "test" ? s.order[idx] : p.sens,
    duration: { analysis: 45, dpi: 60, train: 60, test: 30, verify: 22.5 }[
      kind
    ],
    seed: verify ? 31 : Math.floor(idx / s.candidates.length) * 13,
    x: 0,
    y: 0,
    down: false,
    hit: 0,
    shots: 0,
    over: 0,
    under: 0,
    extra: 0,
    times: [],
    track: 0,
    on: 0,
    segment: -1,
    last: 0,
    path: [],
    t: -2,
  };
  canvas.hidden = false;
  try {
    await acquire(id);
    if (id !== token) return;
    round.input = inputMode;
    if (kind !== "dpi" && session.checkedMode !== inputMode)
      round.check = { x: 0, y: 0, down: false, clicks: 0, travel: 0, since: 0 };
    started = performance.now() + 2000;
    async function frame() {
      if (id !== token) return;
      try {
        let events =
          linux || inputMode === "Compatibility" ? await invoke("samples") : [];
        if (id !== token) return;
        if (!linux) events.push(...mouseEvents.splice(0));
        if (round.check) {
          if (checkMouse(round.check, events)) {
            session.checkedMode = inputMode;
            delete round.check;
            started = performance.now() + 2000;
          }
          if (id === token) requestAnimationFrame(frame);
          return;
        }
        let t = (performance.now() - started) / 1000;
        if (t - round.t > 0.5) return interrupt("Frame delay detected");
        step(t, events);
        if (id === token) requestAnimationFrame(frame);
      } catch (e) {
        interrupt(String(e));
      }
    }
    frame();
  } catch (e) {
    interrupt(String(e));
  }
}
function release() {
  token++;
  canvas.hidden = true;
  if (linux || inputMode === "Compatibility")
    invoke("capture", { active: false });
  inputMode = "";
  mouseEvents.length = 0;
  if (document.pointerLockElement === canvas) document.exitPointerLock();
  round = null;
}
function interrupt(msg) {
  if (!round) return;
  let { kind, title } = round;
  session.checkedMode = null;
  release();
  if (kind === "input" && msg === "Mouse released.") return render(0);
  modal(kind === "input" ? "Mouse test stopped" : "Round stopped", msg, {
    Retry: () => play(kind, title),
    ...(!linux && !session.compatibility
      ? {
          "Retry in compatibility mode": () => {
            session.compatibility = true;
            play(kind, title);
          },
        }
      : {}),
    Exit: () => render(),
  });
}
window.onblur = () => interrupt("Window lost focus");
window.onresize = () => interrupt("Window resized");
window.onkeydown = (e) => {
  if (round?.kind === "input") {
    if (e.key === "Escape") {
      e.preventDefault();
      release();
      render(0);
    } else if (e.code === "KeyR" && round.check) {
      Object.assign(round.check, {
        x: 0,
        y: 0,
        travel: 0,
        clicks: 0,
        down: false,
        since: 0,
      });
    }
    return;
  }
  if (round && e.key === "Escape") {
    e.preventDefault();
    interrupt("No score recorded for this round.");
  }
};
document.oncontextmenu = (e) => e.preventDefault();
function spawn(r, t) {
  r.n++;
  let n = r.n + r.seed;
  r.origin = [r.x, r.y];
  r.entered = null;
  r.x0 = t;
  r.past = false;
  r.turns = 0;
  r.sign = 0;
  if (r.kind === "analysis") {
    let a =
      [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4][r.n % 4] +
      (r.n % 8 >= 4 ? Math.PI : 0);
    r.tx = Math.cos(a) * H * 0.3;
    r.ty = Math.sin(a) * H * 0.3;
    r.x = -r.tx;
    r.y = -r.ty;
    r.path = [[r.x, r.y]];
    r.radius = 17;
    return;
  }
  let scale = !isCursorMode(m) ? 1 : H / 58;
  if (r.task === 6) {
    r.radius = 1.75;
    r.tx = (n % 2 ? 1 : -1) * (4 + (n % 3) * 4);
    r.ty = n % 2 ? -4 : 12;
    return;
  }
  if (r.task === 5) {
    r.radius = 2.25;
    return;
  }
  r.radius = scale * [1.65, 0.75, 2.6, 1.9, 1.25][r.task];
  r.tx =
    scale *
    (r.task === 1 ? 3 : r.task === 3 ? 19 : 13) *
    (n % 2 ? 1 : -1) *
    (0.65 + 0.35 * Math.abs(Math.cos(n * 2)));
  r.ty = scale * Math.sin(n * 7) * (r.task === 1 ? 2 : 7);
}
function step(t, events) {
  let r = round,
    s = session,
    dt = Math.max(0, t - Math.max(0, r.t));
  const beat = Math.max(0, Math.ceil(-t));
  if (beat !== r.beat) {
    feedback.play(beat ? "tick" : "go");
    r.beat = beat;
  }
  r.t = t;
  if (events.some(([, dx, dy]) => dx || dy)) r.moved = true;
  for (const [, , , flags] of events) {
    if (flags & 1) r.held = true;
    if (flags & 2) r.held = false;
  }
  if (t < 0) {
    paint(r);
    return;
  }
  if (t >= r.duration) {
    finish(r);
    return;
  }
  let seg = Math.floor(t / (r.duration / 5));
  if (seg !== r.segment) {
    r.segment = seg;
    r.task = r.kind === "train" ? s.skill : [0, 1, 2, 3, 4][(seg + r.seed) % 5];
    if (["analysis", "dpi"].includes(r.kind)) r.task = 0;
    if (r.kind !== "analysis" || seg === 0) {
      r.n = 0;
      r.x = r.y = 0;
      spawn(r, t);
    }
  }
  let tracking = r.task === 2 || r.task === 5;
  if (tracking && !isCursorMode(m)) r.down = !!r.held;
  if (tracking) {
    let k = t - (seg * r.duration) / 5 + r.seed;
    r.tx = Math.sin(k * 1.75) * (!isCursorMode(m) ? 15 : H * 0.26);
    r.ty = Math.sin(k * 2.6) * (!isCursorMode(m) ? 6 : H * 0.11);
    if (r.task === 5) {
      r.tx =
        ((16 * 2) / Math.PI) * Math.asin(Math.sin(k * 2.7)) +
        3 * Math.sin(k * 5.4);
      r.ty = 3 - 7 * Math.max(0, Math.sin(k * 4.8));
    }
    r.track += dt;
  }
  let gain =
    r.kind === "dpi"
      ? 1
      : r.kind === "analysis"
        ? (800 / (p.dpi || 800)) * 0.55
        : m
          ? gainFor(m, p, r.sens)
          : r.sens;
  for (let [, dx, dy, flags] of events) {
    r.x += dx * gain;
    r.y += dy * gain;
    if (r.kind === "dpi") {
      if (flags & 1) {
        finish(r);
        return;
      }
      continue;
    }
    let cursor = isCursorMode(m) || r.kind === "analysis";
    r.x = clamp(r.x, cursor ? -W / 2 : -65, cursor ? W / 2 : 65);
    r.y = clamp(r.y, cursor ? -H / 2 : -50, cursor ? H / 2 : 50);
    let inside =
      r.task === 6
        ? Math.max(Math.abs(r.tx - r.x), Math.abs(r.ty - r.y)) <= r.radius
        : dist(r.tx - r.x, r.ty - r.y) <= r.radius;
    if (!inside) r.entered = null;
    else r.entered ??= t;
    if (flags & 1) r.down = !cursor || inside;
    if (flags & 2) r.down = false;
    if (r.kind === "analysis") {
      if (dist(r.x - r.path.at(-1)[0], r.y - r.path.at(-1)[1]) > 2)
        r.path.push([r.x, r.y]);
      if (flags & 1) feedback.mark(r, r.x, r.y, inside);
      if (inside && flags & 1) {
        s.paths.push({
          points: r.path.map(([x, y]) => [x / H, y / H]),
          goal: [r.tx / H, r.ty / H],
        });
        spawn(r, t);
      }
      continue;
    }
    if (tracking) continue;
    let vx = r.tx - r.origin[0],
      vy = r.ty - r.origin[1],
      len = dist(vx, vy) || 1;
    let remaining = ((r.tx - r.x) * vx + (r.ty - r.y) * vy) / len;
    if (remaining < -r.radius) r.past = true;
    let direction = Math.sign(dx * vx + dy * vy);
    if (direction && direction !== r.sign) {
      if (r.sign) r.turns++;
      r.sign = direction;
    }
    if (flags & 1) {
      r.shots++;
      const landed = inside && (r.task !== 4 || t - r.entered >= 0.08);
      feedback.mark(r, cursor ? r.x : 0, cursor ? r.y : 0, landed);
      if (landed) {
        r.hit++;
        r.times.push(t - r.x0);
        r.extra += Math.min(6, r.turns);
        if (r.past) r.over++;
        spawn(r, t);
      } else if (remaining > r.radius) r.under++;
      else if (remaining < -r.radius) r.over++;
    }
  }
  if (tracking && r.down && dist(r.tx - r.x, r.ty - r.y) <= r.radius)
    r.on += dt;
  if (["test", "verify"].includes(r.kind)) {
    let u = !isCursorMode(m) ? r.x / 55 : r.x / W,
      v = !isCursorMode(m) ? r.y / 36 : r.y / H;
    r.heat[
      clamp(Math.floor((v + 0.5) * 10), 0, 9) * 18 +
        clamp(Math.floor((u + 0.5) * 18), 0, 17)
    ] += dt;
  }
  paint(r);
}
function paint(r) {
  let c = ctx;
  c.fillStyle = "#0b131e";
  c.fillRect(0, 0, W, H);
  c.save();
  c.translate(W / 2, H / 2);
  function circle(x, y, a, color, fill = false) {
    c.beginPath();
    c.arc(x, y, a, 0, 7);
    c.lineWidth = 2;
    c.fillStyle = c.strokeStyle = color;
    fill ? c.fill() : c.stroke();
  }
  function text(str, x, y, size = 17) {
    c.font = "600 " + size + "px Segoe UI, Arial";
    c.fillStyle = "#e3efff";
    c.textAlign = "center";
    c.fillText(translateText(str), x, y, W - 34);
  }
  let analysis = r.kind === "analysis",
    fps = !isCursorMode(m) && !analysis;
  if (r.t < 0) {
    if (feedback.motion) {
      c.strokeStyle = "#62f6d3";
      c.lineWidth = 4;
      c.beginPath();
      c.arc(0, 0, 108, -Math.PI / 2, -Math.PI / 2 + Math.PI * (2 + r.t));
      c.stroke();
    }
    text("Ready   " + Math.ceil(-r.t), 0, 0, 36);
  } else if (r.kind === "dpi")
    text("GO   •   Move 10 cm right and click", 0, 0, 28);
  else {
    let rad = Math.PI / 180;
    // Perspective projection of world directions through a rotating camera.
    function project(x, y) {
      if (!fps) return [x, y, 1];
      let a = (x - r.x) * rad,
        b = y * rad,
        d = r.y * rad;
      let z = Math.cos(b) * Math.cos(a),
        depth = Math.max(0.01, z * Math.cos(d) + Math.sin(b) * Math.sin(d));
      return [
        (F * Math.cos(b) * Math.sin(a)) / depth,
        (F * (Math.sin(b) * Math.cos(d) - z * Math.sin(d))) / depth,
        (F * rad) / depth,
      ];
    }
    c.strokeStyle = "#1b2a3a";
    c.lineWidth = 1;
    for (let i = -90; i <= 90; i += 10) {
      for (let flip of [true, false]) {
        c.beginPath();
        for (let j = -90; j <= 90; j += 5) {
          let x = flip ? i : j,
            y = flip ? j : i;
          if (fps && Math.abs(x - r.x) > 82) continue;
          c.lineTo(...(fps ? project(x, y).slice(0, 2) : [x * 10, y * 10]));
        }
        c.stroke();
      }
    }
    let [x, y, z] = project(r.tx, r.ty),
      a = r.radius * z;
    if (analysis) {
      c.strokeStyle = "#638091";
      c.beginPath();
      c.moveTo(-x, -y);
      c.lineTo(x, y);
      c.stroke();
      c.strokeStyle = "#71c3ff";
      c.beginPath();
      r.path.forEach((pt) => c.lineTo(...pt));
      c.stroke();
    }
    let tx = clamp(x, -W / 2 + 34, W / 2 - 34),
      ty = clamp(y, -H / 2 + 65, H / 2 - 50);
    if (tx !== x || ty !== y) text("◆", tx, ty);
    else drawTarget(c, x, y, a, r.task === 6);
    const cx = fps ? 0 : r.x,
      cy = fps ? 0 : r.y;
    drawSight(c, cx, cy, r.held);
    feedback.pulse(c, r.pulse);
    if (r.held) circle(cx, cy, 21, "#ffe369");
    text(
      analysis
        ? "Trace the line and click"
        : r.task === 2 || r.task === 5
          ? !isCursorMode(m)
            ? "Hold left click and keep the ring over the center crosshair"
            : "Grab the ring and drag with it"
          : r.task === 4
            ? "Hold still for 80 ms, then click"
            : drills[r.task] + "   •   Click the target",
      0,
      -H / 2 + 76,
    );
  }
  text(
    r.title + "     /     " + Math.ceil(r.duration - Math.max(0, r.t)) + "s",
    0,
    -H / 2 + 35,
    20,
  );
  text(
    inputMode +
      "   •   " +
      (r.held
        ? "Left button down"
        : r.moved
          ? "Motion detected"
          : "Move your mouse") +
      "     /     ESC to stop",
    0,
    H / 2 - 20,
    14,
  );
  c.restore();
}
function summarize(r) {
  let mean = avg(r.times),
    sd = Math.sqrt(avg(r.times.map((v) => (v - mean) ** 2)));
  return {
    input: r.input,
    sens: r.sens,
    hit: r.hit,
    shots: r.shots,
    over: r.over,
    under: r.under,
    metrics: [
      r.hit / Math.max(1, r.shots),
      r.hit / (r.duration - r.track || 1),
      r.on / (r.track || 1),
      r.hit / (r.hit + r.over + r.extra * 0.25 || 1),
      mean / (mean + sd || 1),
    ],
  };
}
function movement(paths) {
  let dx = [],
    dy = [],
    eff = [],
    smooth = [],
    angles = [];
  for (let {
    points,
    goal: [x, y],
  } of paths) {
    let len = 0,
      prev,
      changes = [];
    for (let i = 1; i < points.length; i++) {
      let a = points[i][0] - points[i - 1][0],
        b = points[i][1] - points[i - 1][1],
        l = dist(a, b);
      if (!l) continue;
      len += l;
      if (prev) changes.push((1 + (a * prev[0] + b * prev[1]) / l) / 2);
      prev = [a / l, b / l];
    }
    let [u, v] = points.reduce((best, pt) =>
      dist(...pt) < dist(...best) ? pt : best,
    );
    let off = (x * v - y * u) / dist(x, y);
    if (Math.abs(y) < 0.001) dy.push(v);
    if (Math.abs(x) < 0.001) dx.push(u);
    angles.push((Math.atan2(off, dist(x, y)) * 180) / Math.PI);
    eff.push(
      Math.min(
        1,
        dist(points.at(-1)[0] + x, points.at(-1)[1] + y) / (len || 1),
      ),
    );
    smooth.push(avg(changes));
  }
  return {
    dx: avg(dx),
    dy: avg(dy),
    eff: avg(eff),
    smooth: avg(smooth),
    angle: avg(angles),
    paths: paths.slice(0, 16).map((path) => ({
      ...path,
      points: path.points.filter(
        (_, i) => i % Math.ceil(path.points.length / 100) === 0,
      ),
    })),
  };
}
async function finish(r) {
  feedback.play("done");
  release();
  let s = session;
  if (r.kind === "dpi") {
    let dpi = Math.round(Math.abs(r.x) * 0.254);
    if (!dpi || r.t >= 60) return prepare("dpi");
    return modal(
      linux ? "Effective pointer DPI" : "Estimated DPI",
      dpi +
        (linux
          ? " effective DPI • acceleration and remote scaling can change this value."
          : " DPI • repeat if travel was uneven."),
      {
        "Use estimate": () => {
          p.dpi = dpi;
          p.calibrated = false;
          save();
          render();
        },
        Retry: () => prepare("dpi"),
      },
    );
  }
  if (r.kind === "analysis") {
    if (s.paths.length < 4) {
      s.paths = [];
      return modal("More traces needed", "Complete at least four directions.", {
        Retry: () => prepare("analysis"),
        Exit: () => render(),
      });
    }
    s.motion = movement(s.paths);
    if (s.type === "analysis") {
      render(2);
      drawMotion(s.motion);
      return;
    }
    return prepare("test");
  }
  let row = summarize(r);
  if (r.kind === "train")
    return modal(
      "Drill complete",
      r.task === 2 || r.task === 5
        ? "On target " + pct(row.metrics[2])
        : r.hit +
            " hits • " +
            pct(row.metrics[0]) +
            " accuracy • " +
            r.over +
            " overshoots",
      { Repeat: () => prepare("train"), Done: () => render() },
    );
  if (r.hit < 3 || r.track < 1)
    return modal(
      "Incomplete round",
      "Land at least three hits and complete the tracking segment.",
      { Retry: () => prepare(r.kind), Exit: () => render() },
    );
  s.heat = s.heat.map((v, i) => v + r.heat[i]);
  if (r.kind === "test") {
    s.runs.push(row);
    if (s.runs.length < s.order.length) return prepare("test");
    let scores = await invoke("scores", {
      rows: s.runs.map((x) => x.metrics),
      weights: p.weights,
    });
    s.rows = s.candidates
      .map((sens) => {
        let runs = s.runs.filter((x) => x.sens === sens),
          parts = scores.filter((_, i) => s.runs[i].sens === sens);
        return {
          sens,
          parts,
          score: avg(parts),
          accuracy: avg(runs.map((x) => x.metrics[0])),
          speed: avg(runs.map((x) => x.metrics[1])),
          over: avg(runs.map((x) => x.over / x.shots)),
          under: avg(runs.map((x) => x.under / x.shots)),
          track: avg(runs.map((x) => x.metrics[2])),
        };
      })
      .sort((a, b) => b.score - a.score);
    s.base = s.rows.reduce((a, b) =>
      Math.abs(a.sens - p.sens) < Math.abs(b.sens - p.sens) ? a : b,
    );
    s.pair = [s.rows[0].sens, (s.rows[0] === s.base ? s.rows[1] : s.base).sens];
    if (Math.random() < 0.5) s.pair.reverse();
    return prepare("verify");
  }
  s.verify.push(row);
  if (s.verify.length < 2) return prepare("verify");
  let checks = await invoke("scores", {
    rows: s.verify.map((x) => x.metrics),
    weights: p.weights,
  });
  report = decide(s, checks);
  db.history.unshift(report);
  db.history.length = Math.min(50, db.history.length);
  save();
  render(7);
}
function setupFor(a) {
  return JSON.stringify([
    key(),
    a.sens,
    a.dpi,
    a.fov,
    a.cm,
    !!a.calibrated,
    a.clientOnly,
    a.clientSens,
    a.weights,
    a.rate,
  ]);
}
function decide(s, checks) {
  const a = { ...p, rate: rateLabel() };
  const result = recommendation(s, checks, db.history, setupFor(a), (v) =>
    m ? gainFor(m, a, v) : v,
  );
  const tied =
    result.conf === "Low"
      ? [s.rows[0].sens, s.rows[1].sens, s.base.sens]
      : [result.best];
  return {
    a,
    ...result,
    factor: s.factor,
    key: key(),
    date: Date.now(),
    low: Math.min(...tied),
    high: Math.max(...tied),
    rows: s.rows,
    motion: s.motion,
    heat: s.heat,
    base: s.base,
  };
}
function chart(title, id) {
  main.insertAdjacentHTML(
    "beforeend",
    "<h2>" +
      title +
      '</h2><section><canvas class="plot" width="900" height="220" id="' +
      id +
      '"></canvas><p id="' +
      id +
      'info"></p></section>',
  );
  return $("#" + id).getContext("2d");
}
function drawMotion(a) {
  let c = chart("Movement paths", "paths");
  c.translate(450, 110);
  for (let {
    points,
    goal: [x, y],
  } of a.paths) {
    c.strokeStyle = "#a1afc1";
    c.beginPath();
    c.moveTo(-x * 330, -y * 330);
    c.lineTo(x * 330, y * 330);
    c.stroke();
    c.strokeStyle = "#62f6d3aa";
    c.beginPath();
    points.forEach(([u, v]) => c.lineTo(u * 330, v * 330));
    c.stroke();
  }
  $("#pathsinfo").textContent =
    "Mint traces vs. gray guides • midpoint bias " +
    fmt(a.angle, 2) +
    "° • horizontal drift " +
    pct(a.dx) +
    " • vertical drift " +
    pct(a.dy) +
    " of screen height. Efficiency " +
    pct(a.eff) +
    " • smoothness " +
    pct(a.smooth);
}
function showEvidence({ evidence: e, feedback }) {
  if (!e) return "";
  return `<section class="space"><h3>Why this result?</h3><p>${esc(e.reason)}</p>
  <p>Lead over runner-up • ${fmt(e.margin, 2)} points</p>
  <p>Against ${fmt(e.opponent, 6)} • Blind rounds ${e.repeats.map((x) => fmt(x, 2)).join(" / ")} • Verification ${fmt(e.verification, 2)} points</p>
  <p>${esc(message("{0} of {1} matching sessions support the leader or a nearby setting. Confidence is an estimate.", fmt(e.support), fmt(e.total)))}</p>
  <h3>How did it feel ${m ? "in game" : "on your desktop"}?</h3><p>${feedback ? "Saved locally • " + esc(feedback) : "Optional personal note. This won’t affect scoring."}</p>
  <div class="actions">${["Better", "Same", "Worse", "Clear"].map((x) => button(x, "feedback-" + x)).join("")}</div></section>`;
}
function showReport() {
  let { a, rows, best, base, conf, low, high, motion, heat } = report,
    top = rows[0],
    cm = measured(m) && !a.calibrated ? 0 : cm360(m, a, best);
  let previous = db.history.find(
    (x) => x.key === key() && x.date < report.date,
  );
  main.innerHTML += `<section><div class="tag">${protectedMode()} • ${conf} confidence ${measured(m) && !a.calibrated ? "• Uncalibrated estimate" : ""}</div><h2>${conf === "Low" ? "Keep your current setting" : "Recommended sensitivity"}</h2>
 <em>${fmt(best, 6)}</em><p>${conf === "Low" ? "No clear winner. Retest the range " + fmt(low) + " – " + fmt(high) + "." : esc(message("Your starting value was {0}. The leading setting passed verification.", fmt(a.sens)))}</p>
 <p class="space">${esc(message("At {0}, accuracy changed by {1} percentage points and speed by {2} hits/s compared with baseline.", fmt(top.sens), fmt((top.accuracy - base.accuracy) * 100, 1), fmt(top.speed - base.speed, 2)))} ${top.over > top.under ? "Overshoots were more common. Practice stopping on the target." : top.under > top.over ? "Short clicks were more common. Practice reaching the center before firing." : ""}</p>
 ${previous ? "<p>Previous recommendation • " + fmt(previous.best) + " at " + previous.a.dpi + " DPI</p>" : ""}
 <div class="actions">${primary("Copy sensitivity", "copy") + button("How to apply", "apply") + button("Save as profile", "adopt") + button("Retest", "page1") + button("Narrow search around " + fmt(top.sens), "extend")}</div></section>
 ${showEvidence(report)}
 <p class="space">Polling rate • ${esc(a.rate || "Not recorded")}</p>
 <div class="grid space">${stat("Effective DPI", m && m !== java && a.dpi ? fmt(best * a.dpi, 2) : "—") + (m === osu ? stat("Cursor gain", fmt(best, 2) + "×") : stat("cm / 360°", cm ? fmt(cm, 2) : "—")) + stat("Tracking at leading setting", pct(top.track))}</div>
 ${cm / 2 > a.pad ? "<p>One 180° turn exceeds your mousepad width.</p>" : ""}`;
  let c = chart("Accuracy & speed by sensitivity", "plot"),
    sorted = rows.slice().sort((a, b) => a.sens - b.sens);
  c.font = "16px Segoe UI, Arial";
  c.textAlign = "center";
  sorted.forEach((v, i) => {
    let x = (900 * (i + 0.5)) / rows.length;
    [v.accuracy, v.speed / Math.max(...rows.map((x) => x.speed))].forEach(
      (value, j) => {
        c.fillStyle = j ? "#87afff" : "#62f6d3";
        let xx = x - 68 + j * 70;
        c.fillRect(xx, 168 - 130 * value, 65, 130 * value);
        c.fillText(
          j ? fmt(v.speed, 2) : pct(v.accuracy),
          xx + 32,
          158 - 130 * value,
        );
      },
    );
    c.fillStyle = "#fff";
    c.fillText(
      fmt(v.sens) + "  •  " + fmt(v.score, 1) + " " + t("points"),
      x,
      202,
    );
  });
  $("#plotinfo").textContent =
    "Mint = accuracy • Blue = hits per second, scaled to fastest round pair. Hover for stop errors.";
  $("#plot").onmousemove = (e) => {
    let v =
      sorted[Math.floor((e.offsetX / e.target.clientWidth) * rows.length)];
    if (v)
      e.target.title = translateText(
        "Overshoot events / shot " +
          pct(v.over) +
          " • short misses / shot " +
          pct(v.under),
      );
  };
  c = chart("Aim heatmap", "heat");
  heat.forEach((v, i) => {
    c.fillStyle =
      "rgba(98,246,211," +
      (0.04 + 0.96 * Math.sqrt(v / (Math.max(...heat) || 1))) +
      ")";
    c.fillRect((i % 18) * 50, Math.floor(i / 18) * 22, 48, 20);
  });
  $("#heatinfo").textContent =
    "Brighter cells indicate more time spent aiming there.";
  drawMotion(motion);
}
function applyText() {
  if (m === osu)
    return (
      "osu! / osu!stable → " +
      t("Settings") +
      " → " +
      t("Sensitivity") +
      " • " +
      fmt(report.best, 2) +
      "×\nMouse only. Use relative input at the same resolution. Stable is an estimate."
    );
  if (m === java)
    return (
      "Minecraft Java Edition → Options → Controls → Mouse Settings. Set sensitivity near " +
      fmt(report.best) +
      "% and verify your turn distance."
    );
  if (m >= bedrock)
    return (
      modes[m] +
      " • Try " +
      fmt(report.best) +
      " on the same sensitivity slider you calibrated. Verify the turn distance and keep your DPI fixed."
    );
  let v = fmt(report.best, 6);
  return (
    [
      linux
        ? "Compare relative gain in Linux mouse settings. Desktop acceleration may affect measurements."
        : "Compare relative gain in Windows Settings → Bluetooth & devices → Mouse. The Windows slider is nonlinear. Try small changes and retest.",
      "VALORANT → Settings → General → Mouse → Sensitivity: Aim",
      "CS2 → Settings → Keyboard / Mouse → Mouse Sensitivity",
      report.a.clientOnly
        ? "Adjust Roblox client sensitivity. Verify with a full turn."
        : db.game +
          " • Adjust only the experience hip-fire sensitivity. Keep Roblox client sensitivity at " +
          (report.a.clientSens ?? "its original value") +
          ". Verify the turn distance.",
      "Use the hip-fire sensitivity control and verify the measured turn distance.",
      "Use the hip-fire sensitivity control and verify the measured turn distance.",
    ][m] +
    "\nSuggested value: " +
    v +
    " • Keep the same mouse DPI."
  );
}
