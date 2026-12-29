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
      window.startedSounds = 0;
      const start = OscillatorNode.prototype.start;
      OscillatorNode.prototype.start = function (...args) {
        window.startedSounds++;
        return start.apply(this, args);
      };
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
                      ? []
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
    page.setDefaultTimeout(3000);
    assert.equal(await page.inputValue("#mode"), "4");
    await page.click("main [data-do=page1]");
    assert.equal(await page.inputValue("dialog select"), "4");
    await page.click("dialog button:last-child");
    await page.click("main [data-do=page1]");
    await page.selectOption("dialog select", "2");
    await page.click("dialog button:first-child");
    assert.equal(await page.inputValue("#mode"), "2");
    await page.reload();
    assert.equal(await page.inputValue("#mode"), "2");
    await page.click("main [data-do=page1]");
    assert.equal(await page.locator("dialog[open]").count(), 0);
    await page.evaluate(() => {
      localStorage.removeItem("mockFile");
      localStorage.setItem(
        "av1",
        JSON.stringify({ ...db, mode: 3, modeChosen: true }),
      );
      localStorage.setItem(
        "av-feedback",
        JSON.stringify({ volume: 40, motion: true }),
      );
    });
    await page.reload();
    await page.waitForSelector("#mode");
    assert.equal(await page.inputValue("#mode"), "3");
    assert.equal(
      await page.evaluate(
        () => JSON.parse(localStorage.mockFile).feedback.volume,
      ),
      40,
    );
    await page.click("[data-do=browse]");
    await page.fill("dialog input", "mc java");
    assert.equal(await page.inputValue("dialog select"), "6");
    await page.click("dialog button:first-child");
    await page.click("[data-do=page3]");
    assert.equal(await page.locator(".card").count(), 7);
    await page.click("[data-do=page4]");
    await page.selectOption("#to", "6");
    assert.equal(await page.textContent("#out em"), "100%");
    await page.selectOption("#to", "7");
    assert.match(await page.textContent("#out"), /calibrated/);
    await page.evaluate(async () => {
      if (new Set(modes).size !== 158) throw Error("Duplicate games");
      for (let i = 0; i < modes.length; i++) {
        m = i;
        load();
        render(1);
        if (!Number.isFinite(gainFor(m, p, p.sens))) throw Error(modes[i]);
      }
      for (const id of [java, bedrock]) {
        m = id;
        load();
        for (const skill of [5, 6]) {
          begin("train", skill);
          $("dialog").close();
          await play("train", drills[skill]);
          step(0, []);
          step(0.1, [[0, 1, 2, 1]]);
          if (
            !Number.isFinite(round.tx) ||
            round.task !== skill ||
            round.radius <= 0
          )
            throw Error("Invalid drill");
          release();
        }
      }
      for (const value of [0, 50, 100, 200]) {
        if (
          Math.abs(sliderFor(java, null, gainFor(java, null, value)) - value) >
          1e-6
        )
          throw Error("slider");
      }
      m = 3;
      load();
      render(0);
    });
    await page.screenshot({ path: "/tmp/home.png" });
    await page.click("[data-do=page6]");
    await page.click(".effects button");
    assert.ok(await page.evaluate(() => startedSounds > 0));
    await page.fill(".effects input[type=range]", "0");
    await page.uncheck(".effects input[type=checkbox]");
    await page.reload();
    await page.click("[data-do=page6]");
    await page.click(".effects button");
    assert.equal(await page.evaluate(() => startedSounds), 0);
    assert.equal(await page.evaluate(() => feedback.motion), false);
    await page.fill(".effects input[type=range]", "35");
    await page.check(".effects input[type=checkbox]");
    for (let mode = 0; mode < 6; mode++) {
      await page.selectOption("#mode", String(mode));
      for (let i = 0; i < 7; i++) await page.evaluate((n) => render(n), i);
    }
    await page.selectOption("#mode", "3");
    await page.click("[data-do=page1]");
    assert.match(await page.textContent("#rate-status"), /1000 Hz/);
    await page.evaluate(() => (window.mockMouseRates = [125, 1000]));
    await page.click("[data-do=rescan]");
    assert.match(await page.textContent("#rate-status"), /Multiple/);
    await page.fill("#polling", "8000");
    await page.fill("#clientSens", "0.4");
    await page.check("#calibrated");
    await page.fill("#clientSens", "0.5");
    assert.equal(await page.isChecked("#calibrated"), false);
    await page.check("#calibrated");
    await page.evaluate(() => update());
    await page.click("[data-do=page4]");
    assert.match(await page.textContent("#out"), /Keep Roblox at 0.5/);
    await page.selectOption("#from", "1");
    await page.selectOption("#to", "2");
    await page.fill("#vs", "0.4");
    assert.equal(await page.textContent("#out em"), "1.272727");
    await page.fill("#td", "1600");
    assert.equal(await page.textContent("#out em"), "0.636364");
    await page.click("[data-do=page1]");
    assert.equal(await page.inputValue("#polling"), "8000");
    assert.equal(await page.inputValue("#clientSens"), "0.5");
    await page.fill("#challenger", "0.877");
    assert.equal(await page.textContent("#roundCount"), "4");
    await page.click("[data-do=start]");
    assert.equal(await page.evaluate(() => session.order.length), 4);
    await page.click("dialog button:first-child");
    await page.waitForTimeout(100);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(100);
    assert.equal(
      await page.locator("dialog h3").textContent(),
      "Round stopped",
    );
    await page.click("dialog button:last-child");
    await page.evaluate(async () => {
      begin("full");
      $("dialog").close();
      for (let i = 0; i < 9; i++) {
        await play(i === 0 ? "analysis" : i < 7 ? "test" : "verify", "Test");
        for (let t = 0; round && t < 46; t += 0.1) {
          step(t, []);
          if (round)
            step(t + 0.01, [
              [
                0,
                (round.tx - round.x) / (i ? yaw(m, p) * round.sens : 0.55),
                (round.ty - round.y) / (i ? yaw(m, p) * round.sens : 0.55),
                1,
              ],
            ]);
        }
        await new Promise((r) => setTimeout(r, 0));
        $("dialog").close();
      }
    });
    assert.equal(await page.evaluate(() => report.conf), "Low");
    assert.equal(await page.locator(".plot").count(), 3);
    await page.reload();
    await page.click("[data-do=page5]");
    await page.click("[data-do=report0]");
    assert.equal(await page.locator(".plot").count(), 3);
    await page.click("[data-do=feedback-Better]");
    await page.evaluate(() => writes);
    assert.equal(
      await page.evaluate(
        () => JSON.parse(localStorage.mockFile).db.history[0].feedback,
      ),
      "Better",
    );
    await page.click("[data-do=extend]");
    assert.equal(await page.evaluate(() => session.factor), 1.1);
    assert.ok(await page.evaluate(() => session.candidates.includes(p.sens)));
    await page.evaluate(() => {
      $("dialog").close();
      delete report.evidence;
      render(7);
    });
    assert.equal(await page.locator(".plot").count(), 3);
    assert.deepEqual(errors, []);
    console.log("UI flow passed");
  } finally {
    await browser.close();
  }
})();
