// Persisted profile IDs must never be reused. Gaps through 157 are retired profiles.
const java = 6,
  bedrock = 7,
  osu = 158;
const isCursorMode = (id) => id === 0 || id === osu;
const retired = (id) =>
  Number.isInteger(id) && id >= 6 && id < osu && !modes[id];
const library = [
  [
    "Sandbox",
    [1, 100, 25, 20, 30, 15, 10],
    {
      6: "Minecraft Java Edition",
      7: "Minecraft Bedrock Edition",
      8: "Rust",
      9: "DayZ",
      10: "Unturned",
      18: "SCUM",
    },
  ],
  [
    "Tactical",
    [1, 90, 40, 15, 10, 20, 15],
    {
      20: "Counter-Strike: Global Offensive",
      21: "Counter-Strike 1.6",
      22: "Counter-Strike: Source",
      23: "Rainbow Six Siege",
      25: "Escape from Tarkov",
      26: "Arena Breakout: Infinite",
      27: "Hunt: Showdown 1896",
      28: "Ready or Not",
      29: "Insurgency",
      30: "Insurgency: Sandstorm",
      31: "Squad",
      32: "Squad 44",
      33: "Hell Let Loose",
      34: "Arma 3",
      35: "Arma Reforger",
      36: "Gray Zone Warfare",
      37: "Delta Force",
      38: "Ground Branch",
      39: "Zero Hour",
      40: "BattleBit Remastered",
      41: "Bodycam",
      42: "FragPunk",
      43: "CrossFire",
      44: "Black Squad",
      45: "Warface",
    },
  ],
  [
    "Battle royale",
    [1, 100, 30, 20, 25, 15, 10],
    {
      46: "Fortnite",
      47: "Apex Legends",
      48: "PUBG: Battlegrounds",
      49: "Call of Duty: Warzone",
      51: "Farlight 84",
    },
  ],
  [
    "Heroes & arena",
    [1, 103, 20, 20, 35, 10, 15],
    {
      52: "Overwatch 2",
      53: "Marvel Rivals",
      54: "Team Fortress 2",
      55: "THE FINALS",
      56: "Paladins",
      57: "Deadlock",
      58: "Quake Live",
      59: "Quake Champions",
      60: "Quake III Arena",
      61: "Unreal Tournament 2004",
      62: "Splitgate",
      63: "Halo Infinite",
      68: "Titanfall 2",
      69: "Tribes: Ascend",
      70: "Diabotical",
      71: "Xonotic",
      72: "Warfork",
      73: "Krunker",
      74: "Combat Master",
      75: "Aimlabs",
      76: "KovaaK's",
    },
  ],
  [
    "Military",
    [1, 100, 30, 25, 20, 15, 10],
    {
      77: "Battlefield 6",
      78: "Battlefield 2042",
      81: "Battlefield 4",
      87: "Call of Duty: Modern Warfare III (2023)",
      93: "Call of Duty: Black Ops 6",
      94: "Call of Duty: Black Ops 7",
      98: "Enlisted",
    },
  ],
  [
    "Co-op",
    [1, 95, 25, 25, 25, 10, 15],
    {
      103: "Destiny 2",
      106: "Deep Rock Galactic",
      108: "Left 4 Dead 2",
      121: "Killing Floor 2",
      122: "GTFO",
      125: "Roboquest",
    },
  ],
  [
    "Action",
    [1, 95, 30, 20, 20, 15, 15],
    {
      129: "DOOM Eternal",
      131: "ULTRAKILL",
      132: "DUSK",
      156: "Metal: Hellsinger",
    },
  ],
  ["Cursor gain", [1, 90, 40, 25, 10, 10, 15], { 158: "osu!" }],
];
const categories = [
  "Desktop",
  "Tactical",
  "Tactical",
  "Sandbox",
  "General",
  "General",
];
function installGames(modes, defaults) {
  for (const [category, preset, titles] of library) {
    for (const [key, title] of Object.entries(titles)) {
      const id = Number(key);
      if (modes[id]) throw Error("Duplicate game ID " + id);
      categories[id] = category;
      defaults[id] = id === java ? [100, 102.45, ...preset.slice(2)] : preset;
      modes[id] = title;
    }
  }
}
const minecraft = () => m === java || m === bedrock;
const measured = (id) => id >= 3 && id !== java && !isCursorMode(id);
function gainFor(id, profile, value) {
  if (isCursorMode(id)) return value;
  if (id === java) return 1.2 * (0.2 + 0.003 * value) ** 3;
  return value * yaw(id, profile);
}
function sliderFor(id, profile, gain) {
  if (isCursorMode(id)) return gain;
  if (id === java) return (Math.cbrt(gain / 1.2) - 0.2) / 0.003;
  return gain / yaw(id, profile);
}
function searchPicker(select) {
  const search = document.createElement("input");
  search.type = "search";
  search.placeholder = "Search games…";
  search.className = "find-game";
  search.setAttribute("aria-label", "Search " + (select.id || "games"));
  select.before(search);
  const original = Array.from(select.options);
  search.oninput = () => {
    const q = search.value
      .trim()
      .toLowerCase()
      .replace(/^osu!\s+/, "osu!");
    const matches = original.filter((o) => {
      const id = Number(o.value);
      return [
        o.textContent,
        id === osu ? "osu!lazer osu!stable osu lazer osu stable rhythm" : "",
        categories[id],
        t(categories[id]),
        id === java ? "mc java" : id === bedrock ? "mc bedrock" : "",
        o.textContent
          .replace("Call of Duty", "cod")
          .replace("Battlefield", "bf"),
      ]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
    const old = select.value;
    select.replaceChildren(...matches);
    if (matches.some((o) => o.value === old)) select.value = old;
    select.disabled = !matches.length;
    search.setCustomValidity(matches.length ? "" : t("No matching games"));
    if (select.id === "from" || select.id === "to") convert();
  };
  search.onkeydown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (select.disabled) search.reportValidity();
      else select.focus();
    }
  };
}
