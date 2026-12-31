const $ = (q) => document.querySelector(q),
  main = $("main"),
  invoke = window.__TAURI__?.core.invoke;
const linux =
  navigator.platform.startsWith("Linux") && !!window.__TAURI__?.event;
$("#platform").textContent = linux ? "Linux" : "Windows";
const modes = [
  "General Desktop",
  "Valorant",
  "CS2",
  "Roblox • RIVALS",
  "General FPS",
  "Custom",
];
const pages = [
  "Home",
  "Sensitivity Finder",
  "Mouse Analysis",
  "Training",
  "Converter",
  "History",
  "Settings",
];
const paths = [
  "M3 10L12 3L21 10V21H15V14H9V21H3Z",
  "M12 1V7M12 17V23M1 12H7M17 12H23M12 4A8 8 0 1 1 11.99 4",
  "M5 9Q5 2 12 2Q19 2 19 9V15Q19 22 12 22Q5 22 5 15ZM12 6V10",
  "M2 13H7L10 4L14 20L17 11H22",
  "M3 7H21L16 2M21 17H3L8 22",
  "M3 12A9 9 0 1 0 6 5L3 8M3 3V8H8M12 7V12L16 15",
  "M3 6H21M3 12H21M3 18H21M8 4V8M16 10V14M9 16V20",
];
const icon = (n) =>
  `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[n]}"/></svg>`;
const defaults = [
  [1, 90, 35, 20, 15, 15, 15],
  [0.4, 103, 40, 15, 10, 20, 15],
  [1.25, 106.26, 35, 20, 10, 20, 15],
  [1, 90, 25, 25, 25, 10, 15],
  [1, 100, 30, 20, 20, 15, 15],
  [1, 100, 30, 20, 20, 15, 15],
];
installGames(modes, defaults);
let db = {
  version: 1,
  mode: 4,
  game: "RIVALS",
  profiles: {},
  history: [],
};
let m = db.mode,
  p,
  page = 0,
  report;
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
const fmt = formatNumber,
  pct = (v) => fmt(v * 100, 1) + "%";
const key = () => (m === 3 ? "3:" + db.game : String(m));
function load() {
  let [sens, fov, ...weights] = defaults[m];
  p = db.profiles[key()] ??= {
    sens,
    fov,
    weights,
    dpi: 800,
    pad: 40,
    cm: 35,
    calibrated: false,
  };
  if (m === 3 && !p.clientOnly && !p.clientSens) p.calibrated = false;
}
let writes = Promise.resolve();
let writable = true;
function save() {
  db.mode = m;
  if (!writable) return;
  const state = { db: structuredClone(db), feedback: feedback.preferences };
  writes = writes
    .then(() => invoke("write_state", { state }))
    .catch((err) => {
      showAlert(
        "Could not save AimVector data. Changes are in memory only. " + err,
      );
    });
  return writes;
}
async function initialize() {
  try {
    const state = await invoke("read_state");
    const saved = state
      ? state.db
      : JSON.parse(localStorage.getItem("av1") || "null");
    if (state || saved) {
      if (
        !saved ||
        saved.version !== 1 ||
        !saved.profiles ||
        !Array.isArray(saved.history) ||
        !Number.isInteger(saved.mode) ||
        (!modes[saved.mode] && !retired(saved.mode))
      )
        throw Error("Unrecognized profile data.");
      db = saved;
      if (retired(db.mode)) db.mode = 4;
    }
    feedback.restore(
      state
        ? state.feedback
        : JSON.parse(localStorage.getItem("av-feedback") || "null"),
    );
    m = db.mode;
    load();
    if (!state) await save();
  } catch (error) {
    writable = false;
    load();
    showAlert(
      "Could not load AimVector data. Saving is disabled to protect your files. " +
        error,
    );
  }
  startLocalization();
  restoreLook();
  render(0);
}
function chooseMode(destination = 1) {
  const dialog = $("dialog");
  modal(
    "Choose your aiming mode",
    "You can change this later using the mode menu.",
    {
      Continue: () => {
        m = Number(dialog.querySelector("select").value);
        db.modeChosen = true;
        load();
        save();
        render(destination);
      },
      Cancel: () => {},
    },
  );
  const picker = document.createElement("select");
  picker.setAttribute("aria-label", "Aiming mode");
  picker.innerHTML = options(modes, m);
  dialog.querySelector("p").after(picker);
  searchPicker(picker);
  const search = picker.previousElementSibling;
  const status = document.createElement("p");
  picker.after(status);
  const languages = document.createElement("div");
  status.after(languages);
  languagePicker(languages);
  function refresh() {
    const id = Number(picker.value);
    dialog.querySelector("button").disabled = picker.disabled;
    status.textContent = picker.disabled
      ? "No matching games"
      : message("{0} matches", fmt(picker.options.length)) +
        " • " +
        categories[id] +
        " • " +
        (measured(id)
          ? "Measure cm / 360°"
          : id === java
            ? "Java slider 0–200%"
            : !isCursorMode(id)
              ? "Standard rotation"
              : "Cursor gain");
  }
  search.addEventListener("input", refresh);
  picker.onchange = refresh;
  languages.addEventListener("change", refresh);
  refresh();
  search.focus();
}
function modal(title, msg, buttons) {
  let d = $("dialog");
  d.innerHTML =
    "<h3>" +
    esc(title) +
    "</h3><p>" +
    esc(msg) +
    '</p><div class="actions"></div>';
  for (let [name, action] of Object.entries(buttons)) {
    let b = document.createElement("button");
    b.textContent = name;
    b.onclick = () => {
      d.close();
      action();
    };
    d.lastChild.append(b);
  }
  d.showModal();
}
const button = (text, fn, cls = "") =>
  `<button class="${cls}" data-do="${fn}">${text}</button>`;
const primary = (t, f) => button(t + " <span>→</span>", f, "primary");
const stat = (k, v) => `<article><small>${k}</small><em>${v}</em></article>`;
const card = (i, k, t, f) =>
  button(icon(i) + "<b>→</b><h3>" + k + "</h3><p>" + t + "</p>", f, "card");
const field = (id, label, value, min = 0, max = 100000) =>
  `<label>${label}<input required type="number" id="${id}" min="${min}" max="${max}" step="any" value="${value}"></label>`;
const options = (items, n) =>
  items
    .map(
      (s, i) =>
        `<option ${[0, 4, 5].includes(i) ? "" : 'translate="no"'} value="${i}" ${n === i ? "selected" : ""}>${esc(s)}</option>`,
    )
    .join("");
const yaw = (mode, profile) =>
  [0, 0.07, 0.022][mode] ||
  914.4 / (profile.cm * (profile.dpi || 800) * profile.sens);
const cm360 = (mode, a, s) =>
  !isCursorMode(mode) && a.dpi ? 914.4 / (a.dpi * gainFor(mode, a, s)) : 0;
const drills = [
  "Flicks",
  "Micro precision",
  "Tracking",
  "Target switching",
  "Stop control",
  "Strafe duel",
  "Block clutch",
];
const desc = [
  "Snap to each new target",
  "Correct small movements",
  "Follow a moving target",
  "Alternate between sides",
  "Settle before clicking",
  "Hold aim through sidesteps and jumps",
  "Snap down to alternating grid points",
];
let deviceRates = [];
function rateLabel() {
  if (db.polling) return db.polling + " Hz • manual";
  if (deviceRates.length === 1 && deviceRates[0] > 0)
    return deviceRates[0] + " Hz • reported";
  return "Unknown";
}
async function detectRate() {
  const status = $("#rate-status");
  try {
    deviceRates = await invoke("mouse_rates");
    if (!Array.isArray(deviceRates)) deviceRates = [];
  } catch {
    deviceRates = [];
  }
  if (!status || !status.isConnected) return;
  const rates = deviceRates.filter((x) => x > 0);
  status.textContent =
    deviceRates.length > 1
      ? "Multiple pointers detected. Choose manually." +
        (rates.length ? " Reported Hz: " + rates.join(", ") : "")
      : rates.length
        ? "Device reports " + rates[0] + " Hz. Verify in mouse software."
        : "No reliable device rate. Enter the setting from your mouse software.";
}
function rateFields() {
  return `<div class="row space"><label>Polling rate (Hz) • blank for automatic<input id="polling" type="number" min="1" max="100000" step="1" list="rates" placeholder="Automatic" value="${db.polling || ""}"></label><datalist id="rates">${[125, 250, 500, 1000, 2000, 4000, 8000].map((x) => '<option value="' + x + '">').join("")}</datalist><small id="rate-status">Checking mouse…</small>${button("Rescan", "rescan")}</div>`;
}
function isRivals() {
  return db.game.toLowerCase() === "rivals";
}
function sliderLabel(a) {
  return a.clientOnly
    ? "Roblox client sensitivity"
    : db.game + " hip-fire sensitivity";
}
function robloxFields() {
  return `<div class="space">${isRivals() ? "" : '<label><input type="checkbox" id="clientOnly" ' + (p.clientOnly ? "checked" : "") + "> This experience only uses the Roblox slider</label>"}
 <div id="clientRow" ${p.clientOnly ? "hidden" : ""}><label>Roblox client sensitivity • keep fixed<input id="clientSens" type="number" step="any" min="0.00001" max="4" placeholder="Roblox client sensitivity" value="${p.clientSens ?? ""}" ${p.clientOnly ? "disabled" : "required"}></label></div>
 <p>Measure the turn with these settings. Changing either slider requires a new measurement. Only the selected slider is adjusted.</p></div>`;
}
function protectedMode() {
  return [0, 4, 5].includes(m)
    ? modes[m]
    : '<bdi translate="no">' + esc(modes[m]) + "</bdi>";
}
function render(n = page) {
  page = n;
  modes[3] = "Roblox • " + db.game;
  $("nav").innerHTML = pages
    .map((s, i) => button(icon(i) + s, "page" + i, i === n ? "active" : ""))
    .join("");
  main.innerHTML = `<header><h1>${pages[n] || "Assessment report"}</h1>${n === 7 ? "" : `<div class="row">${button(favoriteLabel(), "favorite") + button("Find game", "browse")}<select aria-label="Mode" id="mode">${options(modes, m)}</select></div>`}</header>`;
  let recent = db.history.filter((r) => r.key === key());
  if (n === 0) {
    main.innerHTML +=
      shortcuts() +
      `<section class="hero"><canvas width="650" height="400"></canvas><div class="tag"><i></i> Guided assessment</div><h1>Find your sensitivity</h1><p>Compare three settings in a blind test and see where you aim best.</p>${primary("Start assessment", "page1")} &nbsp; <small>~ 5 min</small></section>
 <div class="row space"><h2>Quick tools</h2>${button("Mouse Input Test", "mouse-test", "input-test")}</div><div class="grid">${card(2, "Mouse analysis", "Visualize drift and control", "page2") + card(3, "Training", "Practice individual skills", "page3") + card(4, "Converter", "Match settings across games", "page4")}</div>
 <h2>Current profile</h2><section class="row"><div><small>Mouse DPI</small><h3>${p.dpi || "Unknown"}</h3></div><div><small>Polling rate</small><h3 id="homeRate">${rateLabel()}</h3></div><div><small>Sensitivity</small><h3>${fmt(p.sens, 6)}</h3></div><div><small>Last recommendation</small><h3>${recent.length ? fmt(recent[0].best) : "No tests yet"}</h3></div>${button("Edit profile", "page6")}</section>`;
    languagePicker($("header"));
    hero();
    detectRate().then(() => {
      if ($("#homeRate")) $("#homeRate").textContent = rateLabel();
    });
  }
  if (n === 1 || n === 6) {
    main.innerHTML += `<form><section><div class="tag">${n === 1 ? "01 / Setup" : "Local profile"}</div><h2>${protectedMode()}</h2>
 ${
   m === 3
     ? '<label>Experience • enter a name to create or switch profiles<input id="game" list="games" maxlength="60" value="' +
       esc(db.game) +
       '"></label><datalist id="games">' +
       Object.keys(db.profiles)
         .filter((k) => k.startsWith("3:"))
         .map((k) => '<option value="' + esc(k.slice(2)) + '">')
         .join("") +
       "</datalist>" +
       button("Load experience", "game") +
       "<hr>"
     : ""
 }
 <div class="grid">${field("dpi", "Mouse DPI • 0 if unknown", p.dpi) + field("sens", m === 3 ? esc(sliderLabel(p)) : m === java ? "Java sensitivity (%)" : m ? "Current sensitivity" : "Current multiplier", p.sens, m === java ? 0 : m === osu ? 0.1 : 0.00001, m === java ? 200 : m === osu ? 10 : m === 3 && p.clientOnly ? 4 : 100000) + field("pad", "Mousepad width (cm)", p.pad, 1)}
 ${!isCursorMode(m) ? field("fov", "Horizontal FOV (°)", p.fov, 35, 155) : ""}${measured(m) ? field("cm", "Measured cm / 360°", p.cm, 1, 500) : ""}</div>
 ${m === 3 ? robloxFields() : ""}
 ${n === 1 ? '<label>Compare against one sensitivity (optional)<input type="number" step="any" id="challenger" placeholder="Leave blank for automatic search"></label>' : ""}
 ${rateFields()}
 <p class="space">${m === osu ? "osu! / osu!stable • Mouse only. Use relative input at the same resolution. Stable is an estimate." : m === java ? "Use the Java sensitivity percent (0–200). Normal is 100%. Enter horizontal FOV. A 70° vertical FOV is about 102.45° at 16:9." : measured(m) ? "In-game, line up with a landmark and measure mouse travel for one full hip-fire turn. Enter that distance above. Results assume linear sensitivity. With unknown DPI, camera scale is approximate." : m ? "Use hip-fire settings and leave mouse DPI unchanged." : "The desktop test simulates cursor gain from relative mouse movement. Compare relative changes only."}</p>
 ${measured(m) ? "<label><input type=checkbox id=calibrated " + (p.calibrated ? "checked" : "") + "> I measured this turn at the entered DPI and sensitivity</label>" : ""}
 ${m === 5 ? '<h2>Scoring weights</h2><div class="grid">' + p.weights.map((v, i) => field("w" + i, ["Accuracy", "Speed", "Tracking", "Stopping", "Consistency"][i], v, 0, 100)).join("") + "</div>" : ""}
 <div class="actions">${primary(n === 1 ? "Begin movement test" : "Save profile", n === 1 ? "start" : "save") + button("Measure DPI", "dpi")}</div></section></form>`;
    detectRate();
    function syncComparison() {
      if (!$("#challenger")) return;
      for (const prop of ["min", "max", "step"])
        $("#challenger")[prop] = $("#sens")[prop];
      if ($("#roundCount"))
        $("#roundCount").textContent = $("#challenger").value
          ? "4"
          : "Usually 6";
    }
    if (m === osu) $("#sens").step = "0.01";
    syncComparison();
    $("form").oninput = (e) => {
      if (
        measured(m) &&
        ["sens", "clientSens", "clientOnly", "dpi", "cm", "fov"].includes(
          e.target.id,
        )
      )
        $("#calibrated").checked = false;
      if (e.target.id === "clientOnly") {
        const only = e.target.checked;
        $("#clientRow").hidden = only;
        $("#clientSens").disabled = only;
        $("#clientSens").required = !only;
        $("#sens").max = only ? 4 : 100000;
        $("#sens").parentElement.firstChild.nodeValue = sliderLabel({
          clientOnly: only,
        });
      }
      syncComparison();
    };
    if (n === 1)
      main.insertAdjacentHTML(
        "beforeend",
        "<h2>Up next</h2><p>45s movement analysis &nbsp; → &nbsp; <span id=roundCount>Usually 6</span> × 30s blind rounds &nbsp; → &nbsp; 45s verification</p>",
      );
  }
  if (n === 2)
    main.innerHTML +=
      '<section><div class="tag">45 seconds</div><h2>How straight do you move?</h2><p>Trace horizontal, vertical and diagonal paths. See directional bias, smoothness and path efficiency. This measures movement, not physical grip angle.</p><div class="actions">' +
      primary("Start analysis", "analysis") +
      "</div></section>";
  if (n === 3)
    main.innerHTML +=
      "<p>" +
      protectedMode() +
      ' • 60s per drill</p><div class="grid space">' +
      drills
        .slice(0, minecraft() ? 7 : 5)
        .map((d, i) =>
          card(
            3,
            isCursorMode(m) && i === 2 ? "Drag and follow" : d,
            desc[i],
            "train" + i,
          ),
        )
        .join("") +
      "</div>";
  if (n === 4) {
    main.innerHTML +=
      '<section><div class="tag">Match physical rotation</div><h2>Hip-fire converter</h2><div class="grid">' +
      field("vd", "Source DPI", p.dpi || 800, 1) +
      field("vs", "Sensitivity (Java uses %)", m ? p.sens : 1, 0) +
      field("td", "Target DPI", p.dpi || 800, 1) +
      '</div><div class="grid space"><label>From<select id="from">' +
      options(modes, m || 2) +
      '</select></label><label>To<select id="to">' +
      options(modes, m === osu ? osu : m === 1 ? 2 : 1) +
      '</select></label></div><div id="out" class="space"></div></section>';
    searchPicker($("#from"));
    searchPicker($("#to"));
    main.oninput = convert;
    convert();
  } else main.oninput = null;
  if (n === 5)
    main.innerHTML +=
      "<p>Saved assessments for " +
      protectedMode() +
      "</p>" +
      (recent
        .map(
          (r, i) =>
            '<section class="row space"><div>' +
            new Date(r.date).toLocaleString(locale) +
            "<p>" +
            r.a.dpi +
            " DPI • " +
            r.conf +
            " confidence</p></div><em>" +
            fmt(r.a.sens) +
            " → " +
            fmt(r.best) +
            "</em>" +
            button("View report", "report" + i) +
            "</section>",
        )
        .join("") ||
        "<h2>No completed assessments yet</h2>" +
          primary("Get started", "page1"));
  if (n === 6) {
    appearance();
    feedback.settings(main);
    const languages = document.createElement("section");
    $("header").after(languages);
    languagePicker(languages);
  }
  if (n === 7) showReport();
  window.scrollTo(0, 0);
}
function convert() {
  let a = +$("#from").value,
    b = +$("#to").value,
    x = +$("#vd").value,
    y = +$("#td").value,
    s = +$("#vs").value;
  let A = db.profiles[a === 3 ? "3:" + db.game : a],
    B = db.profiles[b === 3 ? "3:" + db.game : b];
  const roblox = a === 3 || b === 3;
  if (!$("#from").disabled && !$("#to").disabled && (a === osu || b === osu)) {
    const out = $("#out");
    if (a !== b) {
      out.textContent =
        "osu! • No cm/360 conversion. Select osu! on both sides to change DPI.";
      return;
    }
    const value = (s * x) / y;
    if (!(
      x > 0 &&
      y > 0 &&
      s >= 0.1 &&
      s <= 10 &&
      value >= 0.1 &&
      value <= 10
    )) {
      out.textContent =
        "osu! • 0.10× – 10.00× • " + t("Enter positive values.");
      return;
    }
    out.innerHTML =
      "<em>" +
      fmt(value, 2) +
      "×</em>osu! / osu!stable • Mouse only. Use relative input at the same resolution. Stable is an estimate.";
    return;
  }
  const profile = a === 3 ? A : B;
  if (roblox && !profile?.clientOnly && !profile?.clientSens) {
    $("#out").textContent =
      "Save the Roblox client and experience sensitivities in Settings and measure a full turn.";
    return;
  }
  if ($("#from").disabled || $("#to").disabled) {
    $("#out").textContent = "No matching games";
    return;
  }
  if (a === java && (s < 0 || s > 200)) {
    $("#out").textContent = "Enter the Java slider percentage from 0 to 200.";
    return;
  }
  if (
    !$("#vs").value ||
    ![x, y].every((v) => Number.isFinite(v) && v > 0) ||
    (!s && a !== java) ||
    s < 0
  ) {
    $("#out").textContent = "Enter positive values.";
    return;
  }
  const result =
    a && b && (!measured(a) || A?.calibrated) && (!measured(b) || B?.calibrated)
      ? sliderFor(b, B, (x * gainFor(a, A, s)) / y)
      : 0;
  if (b === java && (result < -1e-7 || result > 200.0000001)) {
    $("#out").textContent = "Outside the Java slider range. Adjust target DPI.";
    return;
  }
  if (
    (a === 3 && A?.clientOnly && s > 4) ||
    (b === 3 && B?.clientOnly && result > 4)
  ) {
    $("#out").textContent =
      "Outside the Roblox client slider range. Adjust DPI.";
    return;
  }
  $("#out").innerHTML =
    !a || !b
      ? "Desktop gain has no rotation equivalent."
      : (measured(a) && (!A?.dpi || !A.calibrated)) ||
          (measured(b) && (!B?.dpi || !B.calibrated))
        ? "Save a calibrated profile with DPI for each selected game."
        : x > 0 && y > 0 && s >= 0
          ? "<em>" +
            fmt(result, 6) +
            (b === java ? "%" : "") +
            "</em>" +
            fmt(914.4 / (x * gainFor(a, A, s)), 2) +
            " cm / 360° • " +
            (measured(a) || measured(b)
              ? "Estimated from saved calibration" +
                (roblox
                  ? " • " +
                    (a === 3 ? "Source" : "Target") +
                    " slider: " +
                    esc(sliderLabel(profile)) +
                    (profile.clientOnly
                      ? ""
                      : " • Keep Roblox at " + profile.clientSens)
                  : "")
              : a === java || b === java
                ? "Java sensitivity in percent • nearest slider setting may differ"
                : "Standard yaw values")
          : "Enter positive values.";
  if ($("#out em")) turnCheck(914.4 / (x * gainFor(a, A, s)));
}
function update() {
  if (!$("form").reportValidity()) return false;
  let weights =
    m === 5 ? p.weights.map((_, i) => +$("#w" + i).value) : p.weights;
  if (!weights.some(Boolean)) {
    showAlert("Choose at least one positive weight.");
    return false;
  }
  if (m === 3) {
    if ($("#game").value.trim() !== db.game) {
      showAlert("Load the experience before saving its settings.");
      return false;
    }
    p.clientOnly = !!$("#clientOnly")?.checked;
    p.clientSens = p.clientOnly ? null : +$("#clientSens").value;
  }
  db.polling = +$("#polling").value || null;
  p.weights = weights;
  if (measured(m)) p.calibrated = $("#calibrated").checked;
  for (let k of ["dpi", "sens", "pad", "cm", "fov"])
    if ($("#" + k)) p[k] = +$("#" + k).value;
  save();
  return true;
}
document.onchange = (e) => {
  if (e.target.id === "mode") {
    m = +e.target.value;
    load();
    save();
    render();
  }
};
document.onsubmit = (e) => e.preventDefault();
document.onclick = (e) => {
  let a = e.target.closest("button")?.dataset.do;
  if (!a) return;
  e.preventDefault();
  if (a === "favorite") {
    const i = db.favorites.indexOf(key());
    if (i < 0) db.favorites.push(key());
    else db.favorites.splice(i, 1);
    save();
    if (page === 0) render(0);
    else e.target.closest("button").textContent = favoriteLabel();
    return;
  }
  if (a.startsWith("quick-")) {
    const k = db.favorites[+a.slice(6)];
    m = k.startsWith("3:") ? 3 : +k;
    if (m === 3) db.game = k.slice(2);
    db.modeChosen = true;
    load();
    save();
    render(1);
    return;
  }
  if (a === "browse") return chooseMode(page);
  if (a === "page1" && !db.modeChosen) return chooseMode();
  if (a.startsWith("page")) render(+a.slice(4));
  if (a === "rescan") detectRate();
  if (a === "game") {
    db.game = $("#game").value.trim() || "RIVALS";
    load();
    save();
    render();
  }
  if (a === "save" && update()) render(0);
  if (a === "dpi" && update()) begin("dpi");
  if (a === "start" && update()) {
    const value = $("#challenger").value;
    const start = () =>
      begin("full", 0, p.sens, 1.25, value === "" ? null : +value);
    if (measured(m) && !p.calibrated)
      modal(
        "Uncalibrated camera",
        "The 35 cm example may differ from your game. Enter a measured turn for a closer match, or continue for a relative comparison.",
        { "Edit setup": () => {}, "Continue estimate": start },
      );
    else start();
  }
  if (a === "mouse-test") begin("input");
  if (a === "analysis") begin("analysis");
  if (a.startsWith("train")) begin("train", +a.slice(5));
  if (a.startsWith("report")) {
    report = db.history.filter((r) => r.key === key())[+a.slice(6)];
    render(7);
  }
  if (a === "extend") {
    if (setupFor(report.a) !== setupFor({ ...p, rate: rateLabel() }))
      return showAlert(
        "Your profile has changed. Start a new assessment first.",
      );
    begin(
      "full",
      0,
      report.rows[0].sens,
      (report.factor ?? 1.25) > 1.1 ? 1.1 : 1.05,
    );
  }
  if (a.startsWith("feedback-")) {
    report.feedback = a === "feedback-Clear" ? null : a.slice(9);
    save();
    render(7);
  }
  if (a === "copy" && !navigator.clipboard)
    return showAlert("Copy manually: " + fmt(report.best, 6));
  if (a === "copy")
    navigator.clipboard
      .writeText(String(+report.best.toFixed(6)))
      .catch(() => showAlert("Copy manually: " + fmt(report.best, 6)));
  if (a === "apply") modal("Apply manually", applyText(), { Done: () => {} });
  if (a === "adopt") {
    Object.assign(p, report.a, {
      sens: report.best,
      cm: measured(m)
        ? (report.a.cm * report.a.sens) / report.best
        : report.a.cm,
    });
    if (measured(m) && report.best !== report.a.sens) p.calibrated = false;
    save();
    render(0);
  }
};
function hero() {
  let c = $(".hero canvas").getContext("2d");
  c.translate(350, 200);
  for (let j = -12; j <= 12; j++)
    for (let i = -17; i <= 17; i++) {
      c.fillStyle = "#62f6d328";
      c.fillRect(i * 22, j * 22, 2, 2);
    }
  for (let i = 0; i < 65; i++) {
    c.strokeStyle = "rgba(87,245,213," + (0.045 + i * 0.003) + ")";
    c.beginPath();
    c.ellipse(38 - i * 0.6, 0, 305 - i * 3.8, 230 - i * 2.75, i * 0.026, 0, 7);
    c.stroke();
  }
  c.strokeStyle = "#64ffda";
  c.lineWidth = 3;
  c.beginPath();
  c.arc(0, 0, 44, 0, 7);
  c.stroke();
  for (let i = 0; i < 4; i++) {
    c.rotate(Math.PI / 2);
    c.fillStyle = "#63ffda";
    c.fillRect(-2, 25, 4, 36);
  }
  c.shadowBlur = 30;
  c.shadowColor = "#5fffd6";
  c.beginPath();
  c.arc(0, 0, 10, 0, 7);
  c.fill();
}
initialize();

// Independent in-game measurements, never written back into calibration.
function turnCheck(expected) {
  const panel = document.createElement("details");
  panel.className = "space";
  panel.innerHTML = `<summary>Check in game • ${fmt(expected, 2)} cm per turn</summary>
  <p class="space">Apply the target sensitivity and DPI. Without zoom or acceleration, line up with a landmark and measure one full horizontal turn three times. Use a different setting from your calibration point.</p>
  <div class="grid space">${[1, 2, 3].map((i) => field("turn" + i, "Turn " + i + " (cm)", "", 0.001)).join("")}</div>
  <p class="space" aria-live="polite">Enter three measurements to compare.</p>`;
  $("#out").append(panel);
  panel.oninput = (e) => {
    e.stopPropagation();
    const values = Array.from(
      panel.querySelectorAll("input"),
      (t) => t.valueAsNumber,
    ).sort((a, b) => a - b);
    panel.lastElementChild.textContent = values.every(
      (v) => Number.isFinite(v) && v > 0,
    )
      ? "Median " +
        fmt(values[1], 2) +
        " cm • " +
        fmt(100 * (values[1] / expected - 1), 2) +
        "% from prediction • Spread " +
        fmt(values[2] - values[0], 2) +
        " cm. Positive means a slower turn. Repeat in both directions."
      : "Enter three positive distances.";
  };
}
