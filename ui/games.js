// Append new groups at the end. The six original slots and all subsequent
// indices are persisted in state.json. Display sorting never changes IDs.
const java = 6,
  bedrock = 7;
const library = [
  [
    "Sandbox",
    [1, 100, 25, 20, 30, 15, 10],
    "Minecraft Java Edition|Minecraft Bedrock Edition|Rust|DayZ|Unturned|ARK: Survival Evolved|ARK: Survival Ascended|7 Days to Die|Valheim|Palworld|The Forest|Sons of the Forest|SCUM|Garry's Mod",
  ],
  [
    "Tactical",
    [1, 90, 40, 15, 10, 20, 15],
    "Counter-Strike: Global Offensive|Counter-Strike 1.6|Counter-Strike: Source|Rainbow Six Siege|Rainbow Six Extraction|Escape from Tarkov|Arena Breakout: Infinite|Hunt: Showdown 1896|Ready or Not|Insurgency|Insurgency: Sandstorm|Squad|Squad 44|Hell Let Loose|Arma 3|Arma Reforger|Gray Zone Warfare|Delta Force|Ground Branch|Zero Hour|BattleBit Remastered|Bodycam|FragPunk|CrossFire|Black Squad|Warface",
  ],
  [
    "Battle royale",
    [1, 100, 30, 20, 25, 15, 10],
    "Fortnite|Apex Legends|PUBG: Battlegrounds|Call of Duty: Warzone|NARAKA: BLADEPOINT|Farlight 84",
  ],
  [
    "Heroes & arena",
    [1, 103, 20, 20, 35, 10, 15],
    "Overwatch 2|Marvel Rivals|Team Fortress 2|THE FINALS|Paladins|Deadlock|Quake Live|Quake Champions|Quake III Arena|Unreal Tournament 2004|Splitgate|Halo Infinite|Halo: Reach|Halo 3|Halo 2|Halo: Combat Evolved|Titanfall 2|Tribes: Ascend|Diabotical|Xonotic|Warfork|Krunker|Combat Master|Aimlabs|KovaaK's",
  ],
  [
    "Military",
    [1, 100, 30, 25, 20, 15, 10],
    "Battlefield 6|Battlefield 2042|Battlefield V|Battlefield 1|Battlefield 4|Battlefield 3|Battlefield: Bad Company 2|Call of Duty 4: Modern Warfare|Call of Duty: Modern Warfare (2019)|Call of Duty: Modern Warfare II (2022)|Call of Duty: Modern Warfare III (2023)|Call of Duty: Black Ops|Call of Duty: Black Ops II|Call of Duty: Black Ops III|Call of Duty: Black Ops 4|Call of Duty: Black Ops Cold War|Call of Duty: Black Ops 6|Call of Duty: Black Ops 7|Call of Duty: Vanguard|Call of Duty: WWII|Call of Duty: World at War|Enlisted|World War 3|Rising Storm 2: Vietnam|Verdun|Isonzo",
  ],
  [
    "Co-op",
    [1, 95, 25, 25, 25, 10, 15],
    "Destiny 2|Warframe|Helldivers 2|Deep Rock Galactic|Left 4 Dead|Left 4 Dead 2|Back 4 Blood|Payday 2|Payday 3|Warhammer 40,000: Darktide|Vermintide 2|Borderlands 2|Borderlands 3|Borderlands 4|The Division|The Division 2|The First Descendant|Risk of Rain 2|Killing Floor 2|GTFO|Remnant II|Gunfire Reborn|Roboquest|Sea of Thieves|Space Marine 2",
  ],
  [
    "Action",
    [1, 95, 30, 20, 20, 15, 15],
    "DOOM (2016)|DOOM Eternal|DOOM: The Dark Ages|ULTRAKILL|DUSK|Half-Life|Half-Life 2|Black Mesa|Portal|Portal 2|Cyberpunk 2077|Fallout 4|Fallout 76|Starfield|Grand Theft Auto V|Red Dead Redemption 2|Far Cry 3|Far Cry 4|Far Cry 5|Far Cry 6|The Outer Worlds|Resident Evil 4 (2023)|Resident Evil Village|Ghost Recon Wildlands|Ghost Recon Breakpoint|Watch Dogs 2|Sniper Elite 5|Control|Metal: Hellsinger|S.T.A.L.K.E.R. 2",
  ],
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
  for (const [category, preset, titles] of library)
    for (const title of titles.split("|")) {
      categories.push(category);
      defaults.push(
        modes.length === java ? [100, 102.45, ...preset.slice(2)] : preset,
      );
      modes.push(title);
    }
}
const minecraft = () => m === java || m === bedrock;
const measured = (id) => id >= 3 && id !== java;
function gainFor(id, profile, value) {
  if (id === java) return 1.2 * (0.2 + 0.003 * value) ** 3;
  return value * yaw(id, profile);
}
function sliderFor(id, profile, gain) {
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
    const q = search.value.trim().toLowerCase();
    const matches = original.filter((o) => {
      const id = Number(o.value);
      return [
        o.textContent,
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
