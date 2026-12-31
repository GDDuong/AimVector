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
    page.setDefaultTimeout(15000);
    assert.equal(await page.inputValue("#mode"), "4");
    await page.click("main [data-do=page1]");
    assert.equal(await page.inputValue("dialog select:not(.locale)"), "4");
    await page.click("dialog button:last-child");
    await page.click("main [data-do=page1]");
    await page.selectOption("dialog select:not(.locale)", "2");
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
    assert.equal(await page.inputValue("dialog select:not(.locale)"), "6");
    await page.click("dialog button:first-child");
    await page.click("[data-do=page3]");
    assert.equal(await page.locator(".card").count(), 7);
    await page.click("[data-do=page4]");
    await page.selectOption("#to", "6");
    assert.equal(await page.textContent("#out em"), "100%");
    await page.selectOption("#to", "7");
    assert.match(await page.textContent("#out"), /calibrated/);
    await page.evaluate(async () => {
      if (new Set(modes.filter(Boolean)).size !== 81)
        throw Error("Duplicate games");
      for (let i = 0; i < modes.length; i++) {
        if (!modes[i]) continue;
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
    await page.selectOption("#appearance [name=theme]", "Plum");
    await page.selectOption("#appearance [name=style]", "Ring");
    await page.check("#appearance [name=bold]");
    await page.click("[data-do=favorite]");
    await page.evaluate(() => writes);
    await page.reload();
    await page.click("[data-do=quick-0]");
    assert.equal(await page.inputValue("#mode"), "3");
    assert.equal(await page.inputValue("#game"), "RIVALS");
    assert.equal(await page.evaluate(() => db.look.style), "Ring");
    assert.equal(
      await page.evaluate(() => document.documentElement.dataset.theme),
      "Plum",
    );
    await page.click("[data-do=page6]");
    await page.click("#resetLook");
    assert.equal(await page.evaluate(() => db.look.style), "Cross");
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
    await page.click("#out summary");
    for (const [i, v] of [40, 41, 42].entries())
      await page.fill("#turn" + (i + 1), String(v));
    assert.match(await page.textContent("#out"), /Median 41 cm • 0.44%/);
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
    await page.evaluate(() => {
      function close(a, b) {
        if (!Number.isFinite(a) || Math.abs(a - b) > 1e-8)
          throw Error(a + " != " + b);
      }
      close(cm360(1, { dpi: 800 }, 0.4), 40.82142857142857);
      close(cm360(2, { dpi: 800 }, 1), 51.95454545454545);
      close(cm360(java, { dpi: 800 }, 100), 7.62);
      close(gainFor(java, null, 0), 0.0096);
      close(gainFor(java, null, 200), 0.6144);
      const profile = { dpi: 800, cm: 36, sens: 2, clientSens: 0.5 };
      close(cm360(3, profile, 4), 18);
      for (let id = 1; id < modes.length; id++) {
        if (!modes[id] || isCursorMode(id)) continue;
        for (const dest of [1, 2, 3, java]) {
          const s = id === java ? 100 : 1;
          const converted = sliderFor(
            dest,
            profile,
            gainFor(id, profile, s) / 2,
          );
          close(
            cm360(dest, { ...profile, dpi: 800 }, converted) * 0.5,
            cm360(id, profile, s),
          );
          close(
            sliderFor(id, profile, 2 * gainFor(dest, profile, converted)),
            s,
          );
        }
      }
    });
    // A v0.6.1 profile whose selected game is no longer listed.
    await page.evaluate(async () => {
      await writes;
      const old = JSON.parse(localStorage.mockFile);
      old.db.mode = 138;
      old.db.profiles[138] = { sens: 9 };
      old.db.profiles[23].sens = 2.35;
      old.db.favorites = ["138", "23"];
      localStorage.mockFile = JSON.stringify(old);
    });
    await page.reload();
    await page.waitForSelector("#mode");
    assert.equal(await page.inputValue("#mode"), "4");
    assert.equal(await page.locator("#mode option").count(), 81);
    assert.equal(await page.locator("#mode option[value='138']").count(), 0);
    assert.equal(await page.locator("[data-do=quick-0]").count(), 0);
    await page.click("[data-do=quick-1]");
    assert.equal(await page.inputValue("#sens"), "2.35");
    await page.click("[data-do=browse]");
    for (const q of ["osu!stable", "osu!lazer", "osu", "osu stable"]) {
      await page.fill("dialog input", q);
      assert.equal(await page.inputValue("dialog select:not(.locale)"), "158");
    }
    await page.click("dialog button:first-child");
    assert.equal(await page.locator("#cm,#fov,#calibrated").count(), 0);
    await page.fill("#sens", "1.2");
    await page.evaluate(async () => {
      update();
      await writes;
      if (JSON.parse(localStorage.mockFile).db.profiles[138].sens !== 9)
        throw Error("Lost retired data");
      if (cm360(m, p, p.sens) !== 0)
        throw Error("Cursor should have no rotation");
      begin("train", 0);
      $("dialog").close();
      await play("train", "osu!");
      step(0, []);
      step(0.1, [[0, 100, -50, 0]]);
      if (round.x !== 120 || round.y !== -60) throw Error("Wrong cursor gain");
      release();
      begin("full");
      if (
        !session.candidates.includes(0.96) ||
        !session.candidates.includes(1.5)
      )
        throw Error("Wrong multiplier");
      $("dialog").close();
    });
    await page.click("[data-do=page4]");
    await page.fill("#td", "1600");
    assert.equal(await page.textContent("#out em"), "0.6×");
    await page.selectOption("#to", "1");
    assert.match(await page.textContent("#out"), /No cm/);
    assert.deepEqual(errors, []);
    console.log("UI flow passed");
  } finally {
    await browser.close();
  }
})();
