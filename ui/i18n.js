// The language packs are bundled as scripts so startup never needs a network request.
const catalogs = Object.create(null);
const languageNames = {
  en: "English",
  vi: "Tiếng Việt",
  "zh-CN": "简体中文",
  es: "Español",
  "pt-BR": "Português (Brasil)",
  ru: "Русский",
  ja: "日本語",
  ko: "한국어",
  fr: "Français",
  de: "Deutsch",
  tr: "Türkçe",
  id: "Bahasa Indonesia",
  th: "ไทย",
  pl: "Polski",
  "zh-TW": "繁體中文",
  it: "Italiano",
  ar: "العربية",
};
function detectLanguage(tags) {
  for (const tag of tags) {
    const base = tag.toLowerCase().split("-")[0];
    if (base === "zh")
      return /hant|-(tw|hk|mo)\b/i.test(tag) ? "zh-TW" : "zh-CN";
    if (base === "pt") return "pt-BR";
    if (Object.hasOwn(languageNames, base)) return base;
  }
  return "en";
}
let locale = "en",
  numberFormat;
const originalText = new WeakMap(),
  originalAttributes = new WeakMap();
const t = (key) => catalogs[locale]?.[key] ?? key;
function formatNumber(value, precision = 4) {
  return numberFormat.format(+value.toFixed(precision));
}
function languagePicker(parent) {
  const label = document.createElement("label");
  label.className = "language";
  label.append("Language");
  const select = document.createElement("select");
  select.className = "locale";
  select.add(new Option("System default", ""));
  for (const [id, name] of Object.entries(languageNames)) {
    const option = new Option(name, id);
    option.lang = id;
    option.dir = "auto";
    option.translate = false;
    select.add(option);
  }
  select.value = db.language || "";
  select.onchange = () => {
    db.language = select.value;
    activateLanguage();
    if (page === 0) render(0);
    save();
  };
  label.append(select);
  parent.prepend(label);
}
// Translate visible text only. Form values, mode IDs and stored results stay canonical.
let phrases;
function translateText(value) {
  if (locale === "en" || !value) return value;
  if (Object.hasOwn(catalogs.en, value)) return t(value);
  return value.replace(phrases, (key) => t(key));
}
function message(key, ...values) {
  return t(key).replace(/\{(\d+)\}/g, (_, index) => values[index]);
}
function showAlert(message) {
  window.alert(translateText(message));
}
function localizeNode(node) {
  if (node.nodeType === Node.TEXT_NODE) {
    if (
      !node.parentElement ||
      node.parentElement.closest('script,style,[translate="no"],datalist')
    )
      return;
    const last = originalText.get(node);
    const source = last?.translated === node.data ? last.source : node.data;
    if (!source.trim()) return;
    const translated = translateText(source);
    originalText.set(node, { source, translated });
    if (translated !== node.data) node.data = translated;
    return;
  }
  if (
    node.nodeType !== Node.ELEMENT_NODE ||
    node.closest('[translate="no"],script,style,datalist')
  )
    return;
  if (node.matches("[placeholder],[aria-label]")) {
    if (!originalAttributes.has(node))
      originalAttributes.set(
        node,
        ["placeholder", "aria-label"].map((attr) => [
          attr,
          node.getAttribute(attr),
        ]),
      );
    for (const [attr, source] of originalAttributes.get(node))
      if (source) node.setAttribute(attr, t(source));
  }
  for (const child of node.childNodes) localizeNode(child);
}
function activateLanguage() {
  if (!Object.hasOwn(languageNames, db.language)) db.language = "";
  locale =
    db.language ||
    detectLanguage(
      navigator.languages?.length ? navigator.languages : [navigator.language],
    );
  document.documentElement.lang = locale;
  document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
  numberFormat = new Intl.NumberFormat(locale, {
    useGrouping: false,
    maximumFractionDigits: 12,
  });
  for (const select of document.querySelectorAll(".locale"))
    select.value = db.language;
  localizeNode(document.body);
}
function startLocalization() {
  const keys = Object.keys(catalogs.en)
    .filter((k) => !k.includes("{"))
    .sort((a, b) => b.length - a.length);
  phrases = new RegExp(
    "(?<![A-Za-z])(?:" +
      keys.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") +
      ")(?![A-Za-z])",
    "g",
  );
  activateLanguage();
  // Newly mounted panels, async device status and modal dialogs share the same view layer.
  new MutationObserver((changes) => {
    for (const change of changes) {
      if (change.type === "characterData") localizeNode(change.target);
      else
        for (const child of change.addedNodes)
          if (child.isConnected) localizeNode(child);
    }
  }).observe(document.body, {
    subtree: true,
    childList: true,
    characterData: true,
  });
}
