const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME || "/usr/bin/chromium",
    args: ["--no-sandbox"],
  });
  try {
    const page = await browser.newPage({
      locale: "vi-VN",
      viewport: { width: 940, height: 680 },
    });
    page.setDefaultTimeout(15000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.addInitScript(() => {
      window.__TAURI__ = {
        core: {
          invoke: async (cmd, data) =>
            cmd === "read_state"
              ? JSON.parse(localStorage.getItem("file"))
              : cmd === "write_state"
                ? localStorage.setItem("file", JSON.stringify(data.state))
                : [],
        },
      };
    });
    await page.route("http://localhost:8000/**", (r) =>
      r.fulfill({ path: "ui" + new URL(r.request().url()).pathname }),
    );
    await page.goto("http://localhost:8000/index.html");
    await page.waitForSelector("#mode");
    assert.equal(await page.textContent("header h1"), "Trang chủ");
    await page.click("main [data-do=page1]");
    await page.selectOption("dialog .locale", "ar");
    assert.equal(await page.getAttribute("html", "dir"), "rtl");
    await page.click("dialog button:first-child");
    await page.click("[data-do=page6]");
    await page.fill("#sens", "1.234");
    await page.selectOption(".locale", "de");
    assert.equal(await page.inputValue("#sens"), "1.234");
    assert.equal(await page.evaluate(() => fmt(1.234)), "1,234");
    assert.equal(
      await page.inputValue("#appearance select[name=theme]"),
      "Midnight",
    );
    await page.evaluate(() => writes);
    await page.reload();
    await page.waitForSelector("#mode");
    assert.equal(await page.getAttribute("html", "lang"), "de");
    for (const lang of await page.evaluate(() => Object.keys(languageNames))) {
      await page.selectOption(".locale", lang);
      assert.equal(await page.getAttribute("html", "lang"), lang);
      assert.equal(
        await page.textContent("header h1"),
        await page.evaluate(() => t("Home")),
      );
      assert.equal(
        await page.textContent('#mode option[value="6"]'),
        "Minecraft Java Edition",
      );
      for (const n of [1, 3, 4, 6, 0]) {
        await page.evaluate((n) => render(n), n);
        assert(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          lang + " page " + n,
        );
      }
    }
    assert.deepEqual(errors, []);
    console.log(
      "All 17 locales passed switching, persistence, game names and layout checks",
    );
  } finally {
    await browser.close();
  }
})();
