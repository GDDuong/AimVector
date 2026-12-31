const themes = ["Midnight", "Plum", "Graphite"];
const accents = {
  Mint: "#62f6d3",
  Sky: "#80caff",
  Lavender: "#c8abff",
  Peach: "#ffba85",
};
const sightStyles = ["Cross", "Dot", "Ring"];
const standardLook = {
  theme: "Midnight",
  accent: "Mint",
  style: "Cross",
  size: 100,
  sight: "#ffffff",
  target: "#62f6d3",
  bold: false,
};
function restoreLook() {
  db.favorites = Array.isArray(db.favorites)
    ? db.favorites.filter(
        (k) =>
          typeof k === "string" &&
          Object.hasOwn(db.profiles, k) &&
          (k.startsWith("3:") || modes[+k] || retired(+k)),
      )
    : [];
  const look = (db.look = { ...standardLook, ...db.look });
  for (const [k, choices] of Object.entries({
    theme: themes,
    accent: Object.keys(accents),
    style: sightStyles,
  }))
    if (!choices.includes(look[k])) look[k] = standardLook[k];
  for (const k of ["sight", "target"])
    if (!/^#[a-f0-9]{6}$/i.test(look[k])) look[k] = standardLook[k];
  if (!Number.isFinite(look.size) || look.size < 50 || look.size > 175)
    look.size = 100;
  applyTheme();
}
function applyTheme() {
  document.documentElement.dataset.theme = db.look.theme;
  document.documentElement.style.setProperty("--mint", accents[db.look.accent]);
}
function favoriteLabel() {
  return db.favorites.includes(key()) ? "★ Favorited" : "☆ Favorite";
}
function shortcuts() {
  const visible = db.favorites.filter((k) => !retired(+k));
  return visible.length
    ? '<div class="actions shortcuts"><small>Quick setup</small>' +
        visible
          .map((k) =>
            button(
              [0, 4, 5].includes(+k)
                ? modes[+k]
                : '<bdi translate="no">' +
                    esc(
                      k.startsWith("3:") ? "Roblox • " + k.slice(2) : modes[+k],
                    ) +
                    "</bdi>",
              "quick-" + db.favorites.indexOf(k),
              k === key() ? "active" : "",
            ),
          )
          .join("") +
        "</div>"
    : "";
}
function drawSight(c, x, y, held) {
  const look = db.look;
  c.save();
  c.translate(x, y);
  c.scale(look.size / 100, look.size / 100);
  if (look.style === "Cross") {
    for (let j = 0; j < 4; j++) {
      c.rotate(Math.PI / 2);
      c.fillStyle = "#07111d";
      c.fillRect(-3, 6, 6, 13);
      c.fillStyle = held ? "#ffe369" : look.sight;
      c.fillRect(-1.5, 7, 3, 10);
    }
  }
  const ring = look.style === "Ring";
  c.beginPath();
  c.arc(0, 0, ring ? 8 : 3, 0, Math.PI * 2);
  c.strokeStyle = "#07111d";
  c.lineWidth = ring ? 5 : 3;
  c.stroke();
  c.fillStyle = c.strokeStyle = look.sight;
  c.lineWidth = 2;
  ring ? c.stroke() : c.fill();
  c.restore();
}
function drawTarget(c, x, y, r, square) {
  const { target, bold } = db.look;
  c.save();
  c.beginPath();
  if (square) c.rect(x - r, y - r, 2 * r, 2 * r);
  else c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = target + (bold ? "88" : "44");
  c.fill();
  c.strokeStyle = target;
  c.lineWidth = bold ? 4 : 2;
  c.stroke();
  c.beginPath();
  c.arc(x, y, 3, 0, Math.PI * 2);
  c.fillStyle = target;
  c.fill();
  c.restore();
}
function appearance() {
  const panel = document.createElement("section");
  panel.id = "appearance";
  main.append(panel);
  function refresh() {
    const look = db.look;
    const select = (name, title, values) =>
      `<label>${title}<select name="${name}">${values.map((v) => `<option value="${v}" ${v === look[name] ? "selected" : ""}>${v}</option>`).join("")}</select></label>`;
    panel.innerHTML = `<div class="row"><h3>Appearance & aim</h3><button type="button" id="resetLook">Reset appearance</button></div>
    <div class="grid space">${select("theme", "Theme", themes) + select("accent", "Interface accent", Object.keys(accents)) + select("style", "Crosshair", sightStyles)}
    <label>Crosshair color<input type=color name=sight value="${look.sight}"></label>
    <label>Target color<input type=color name=target value="${look.target}"></label>
    <label>Size <output>${look.size}%</output><input type=range name=size min=50 max=175 step=5 value="${look.size}"></label></div>
    <div class="row space"><label><input type=checkbox name=bold ${look.bold ? "checked" : ""}> Stronger target outline & fill</label><small>Visual only • Hitboxes stay the same</small></div>
    <canvas width=540 height=110 aria-label="Crosshair and target preview"></canvas>`;
    $("#resetLook").onclick = () => {
      db.look = { ...standardLook };
      applyTheme();
      refresh();
      save();
    };
    preview();
  }
  function preview() {
    const c = panel.querySelector("canvas").getContext("2d");
    c.fillStyle = "#09131e";
    c.fillRect(0, 0, 540, 110);
    drawTarget(c, 135, 55, 23, false);
    drawTarget(c, 405, 55, 23, true);
    drawSight(c, 270, 55, false);
  }
  panel.oninput = ({ target: t }) => {
    db.look[t.name] =
      t.type === "checkbox"
        ? t.checked
        : t.type === "range"
          ? +t.value
          : t.value;
    panel.querySelector("output").textContent = db.look.size + "%";
    applyTheme();
    preview();
  };
  panel.onchange = () => save();
  refresh();
}
