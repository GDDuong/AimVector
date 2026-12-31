const fs = require("node:fs"),
  vm = require("node:vm"),
  assert = require("node:assert/strict");
const env = vm.createContext({});
for (const file of [
  "i18n.js",
  ...fs.readdirSync("ui/locales").map((f) => "locales/" + f),
])
  vm.runInContext(fs.readFileSync("ui/" + file, "utf8"), env);
const { catalogs, languageNames, detectLanguage } = vm.runInContext(
  "({catalogs,languageNames,detectLanguage})",
  env,
);
const html = fs.readFileSync("ui/index.html", "utf8");
assert.equal(Object.keys(languageNames).length, 17);
for (const lang in languageNames) {
  assert(html.includes("locales/" + lang + ".js"));
  const pack = catalogs[lang];
  assert.deepEqual(
    Object.keys(pack).sort(),
    Object.keys(catalogs.en).sort(),
    lang,
  );
  for (const [k, v] of Object.entries(pack)) {
    assert(v.trim(), lang + " " + k);
    assert.deepEqual(
      (v.match(/\{\d+\}/g) || []).sort(),
      (k.match(/\{\d+\}/g) || []).sort(),
      lang + " " + k,
    );
  }
}
assert.equal(detectLanguage(["zh-Hant-HK"]), "zh-TW");
assert.equal(detectLanguage(["pt-PT"]), "pt-BR");
assert.equal(detectLanguage(["xx", "vi-VN"]), "vi");
assert.equal(detectLanguage(["xx"]), "en");
console.log(Object.keys(catalogs.en).length, "keys checked per language");
