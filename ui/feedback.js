// Short synthesized effects. No audio assets, network, or timers on the input path.
const feedback = (() => {
  let audio, master;
  const defaults = {
    volume: 35,
    motion: !matchMedia("(prefers-reduced-motion: reduce)").matches,
  };
  let options = defaults;
  try {
    options = {
      ...defaults,
      ...JSON.parse(localStorage.getItem("av-feedback")),
    };
  } catch {}
  function apply() {
    document.documentElement.classList.toggle("animate", options.motion);
    if (master) master.gain.value = options.volume / 100;
  }
  apply();
  function unlock() {
    if (!options.volume) return;
    try {
      if (!audio) {
        audio = new AudioContext({ latencyHint: "interactive" });
        master = audio.createGain();
        master.connect(audio.destination);
        apply();
      }
      if (audio.state === "suspended") audio.resume().catch(() => {});
    } catch {}
  }
  // Start Hz, end Hz, seconds, peak gain
  const cues = {
    tap: [790, 410, 0.045, 0.12],
    press: [460, 170, 0.065, 0.17],
    tick: [720, 660, 0.085, 0.15],
    go: [590, 1320, 0.15, 0.19],
    hit: [1480, 790, 0.095, 0.17],
    miss: [175, 85, 0.1, 0.13],
    done: [500, 1650, 0.24, 0.14],
  };
  function play(name) {
    if (!options.volume || !master || audio.state !== "running") return;
    const [start, end, duration, peak] = cues[name],
      now = audio.currentTime;
    const tone = audio.createOscillator(),
      gain = audio.createGain();
    tone.type = name === "miss" ? "triangle" : "sine";
    tone.frequency.setValueAtTime(start, now);
    tone.frequency.exponentialRampToValueAtTime(end, now + duration);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    tone.connect(gain).connect(master);
    tone.start(now);
    tone.stop(now + duration + 0.005);
  }
  document.addEventListener("pointerdown", unlock, true);
  document.addEventListener("keydown", unlock, true);
  document.addEventListener(
    "click",
    (e) => {
      if (e.target.closest("button")) play("tap");
    },
    true,
  );
  function settings(parent) {
    const panel = document.createElement("section");
    panel.className = "effects";
    panel.innerHTML = `<h3>Sound & motion</h3>
    <div class="row space"><label>Sound effects <output></output>
    <input type="range" min="0" max="100" value="${options.volume}"></label>
    <button type="button">Preview hit</button>
    <label><input type="checkbox" ${options.motion ? "checked" : ""}> Animations</label></div>`;
    const [volume, motion] = panel.querySelectorAll("input");
    const output = panel.querySelector("output");
    function sync() {
      options.volume = Number(volume.value);
      options.motion = motion.checked;
      output.textContent = options.volume ? options.volume + "%" : "Muted";
      apply();
    }
    sync();
    panel.oninput = () => {
      sync();
      try {
        localStorage.setItem("av-feedback", JSON.stringify(options));
      } catch {}
    };
    panel.querySelector("button").onclick = () => {
      unlock();
      play("hit");
    };
    parent.insertBefore(panel, parent.querySelector("form"));
  }
  function pulse(ctx, mark) {
    if (!options.motion || !mark) return;
    const progress = (performance.now() - mark.time) / 260;
    if (progress >= 1) return;
    ctx.save();
    ctx.globalAlpha = 0.9 * (1 - progress) ** 2;
    ctx.strokeStyle = mark.color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(mark.x, mark.y, 14 + 38 * progress, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  function mark(owner, x, y, success = true) {
    owner.pulse = {
      x,
      y,
      time: performance.now(),
      color: success ? "#62f6d3" : "#ff976e",
    };
    play(success ? "hit" : "miss");
  }
  return {
    play,
    settings,
    pulse,
    mark,
    get motion() {
      return options.motion;
    },
  };
})();
