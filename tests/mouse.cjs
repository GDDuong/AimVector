const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME || "/usr/bin/chromium",
    args: ["--no-sandbox"],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1150, height: 760 },
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.addInitScript(() => {
      window.__TAURI__ = {
        core: {
          invoke: async (cmd, data) =>
            cmd === "mouse_rates"
              ? window.mockMouseRates || [1000]
              : cmd === "read_state"
                ? JSON.parse(localStorage.getItem("mockFile"))
                : cmd === "write_state"
                  ? localStorage.setItem("mockFile", JSON.stringify(data.state))
                  : cmd === "capture"
                    ? true
                    : cmd === "samples"
                      ? window.sampleTest
                        ? [[0, 5, 2, 0]]
                        : []
                      : data.rows.map(() => 50),
        },
      };
    });
    await page.route("http://localhost:8000/**", (route) =>
      route.fulfill({
        path: "ui/" + new URL(route.request().url()).pathname.slice(1),
      }),
    );
    await page.goto("http://localhost:8000/index.html");
    page.setDefaultTimeout(15000);
    await page.click('[data-do="mouse-test"]');
    await page.waitForFunction(() => round?.check);
    await page.mouse.move(640, 300);
    await page.mouse.move(720, 400, { steps: 4 });
    await page.mouse.click(720, 400);
    await page.waitForFunction(
      () => round.check.travel >= 8 && round.check.clicks === 1,
    );
    await page.waitForTimeout(1300);
    assert.equal(await page.evaluate(() => round.check.clicks), 1);
    await page.keyboard.press("r");
    await page.waitForFunction(
      () => round.check.clicks === 0 && round.check.travel === 0,
    );
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !round && !document.pointerLockElement);
    assert.equal(
      await page.evaluate(
        () => page === 0 && db.history.length === 0 && !$("dialog").open,
      ),
      true,
    );
    for (const fallback of [false, true]) {
      await page.evaluate((force) => {
        if (force)
          canvas.requestPointerLock = () => Promise.reject(Error("blocked"));
        begin("train", 2);
      }, fallback);
      await page.click("dialog button:first-child");
      await page.waitForFunction(() => round?.check);
      const mode = await page.evaluate(() => inputMode);
      console.log(mode);
      assert.equal(mode === "Compatibility", fallback);
      if (fallback)
        await page.evaluate(() => {
          // Mock one Windows cursor sample. Button edges still come from the canvas.
          window.sampleTest = true;
        });
      await page.mouse.move(640, 300);
      await page.mouse.move(730, 425, { steps: 5 });
      await page.waitForFunction(() => round.check.travel >= 8);
      assert.equal(await page.evaluate(() => round.check.clicks), 0);
      await page.mouse.down();
      await page.waitForFunction(() => round.check.down);
      assert.equal(await page.evaluate(() => round.t), -2);
      await page.mouse.up();
      await page.waitForFunction(() => round.check?.clicks === 1);
      await page.waitForFunction(() => round?.t > 0, null, { timeout: 5000 });
      assert.equal(await page.evaluate(() => round.shots), 0);
      await page.mouse.move(790, 480, { steps: 4 });
      await page.mouse.down();
      await page.waitForFunction(
        () => round?.down && round?.held && round?.moved && round.x !== 0,
        null,
        { timeout: 2000 },
      );
      await page.mouse.up();
      await page.waitForFunction(() => !round.down);
      await page.keyboard.press("Escape");
      await page.waitForFunction(() => !round && !document.pointerLockElement);
      await page.click("dialog button:last-child");
    }
    assert.deepEqual(errors, []);
    console.log("Input tests passed");
  } finally {
    await browser.close();
  }
})();
