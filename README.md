# AimVector v0.6.2-BETA

**Which mouse sensitivity actually works for you?** Try three settings without seeing the numbers, then compare your accuracy, speed and control. AimVector runs offline on Windows and Linux using Rust and Tauri.

[Download for Windows x64](https://raw.githubusercontent.com/GDDuong/AimVector/66dfefd4fcc4c08fee0fd0862e905a66bee9c9f7/v0.6.2-BETA/AimVector-v0.6.2-BETA-Windows-x64.zip) · [Download for Linux x64](https://raw.githubusercontent.com/GDDuong/AimVector/66dfefd4fcc4c08fee0fd0862e905a66bee9c9f7/v0.6.2-BETA/AimVector-v0.6.2-BETA-Linux-x64.tar.gz) · [Release notes](CHANGELOG.md)

## How AimVector was built

**AimVector is vibe-coded.** The project creator credits **GPT-6.3 Astra** and **OpenAI Codex** as development tools. The process started with a conversation about finding a better mouse sensitivity. AI helped plan features, write Rust and JavaScript, debug input problems, run tests and prepare releases.

The standalone mouse test came from a real bug report. When the cursor disappeared during drills, we needed a way to check movement and clicks before the timer started.

The app runs offline. Its scoring code compares your results locally, and your aim data stays on your device. The recommendations are estimates. Try them in your game before committing to a new setting.

![AimVector home with General FPS selected](docs/media/home.png)

## New in v0.6.2-BETA

The [shorter catalog](docs/games.md) keeps 81 entries focused on aiming, including Minecraft and Roblox RIVALS. The app hides retired profiles and their shortcuts but keeps their data in your local file under the usual history limits. If you last used a retired game, AimVector opens General FPS.

**osu!** uses a moving cursor. Search for **osu!**, **osu!lazer** or **osu!stable** and enter your mouse sensitivity multiplier. Keep resolution and display scaling fixed. Use relative mouse input. The stable estimate needs in-game verification. For a DPI change, choose osu! on both sides of Converter. [How cursor sensitivity works](docs/conversions.md#osu-mouse-input).

## Languages

Choose **Language** on Home, during first setup or in Settings. **System default** follows your desktop WebView's language preferences. Switch instantly, even offline. Arabic supports right-to-left layout.

English · Tiếng Việt · 简体中文 · Español · Português (Brasil) · Русский · 日本語 · 한국어 · Français · Deutsch · Türkçe · Bahasa Indonesia · ไทย · Polski · 繁體中文 · Italiano · العربية

The first translation pass used Google Translate with additional terminology edits. [Help review a translation](docs/translations.md). Dates and sensitivity results use local formatting. Copied sensitivity values keep a decimal point for pasting into games.

## Quick setup and customization

- **Favorite games** — Click the star next to **Find game**. Home now has a **Quick setup** shortcut for each pinned profile. Save any edits before leaving Settings. Roblox experiences can be pinned separately.
- **Appearance & aim** — In Settings, choose a theme and accent, adjust the crosshair shape, size and color, and customize target color and visibility. Preview changes live. Reset appearance preserves your profiles and history.
- **Check in game** — Open a conversion, apply the target settings manually, then enter three measured turns. The converter shows the median, percentage difference from prediction and spread. These measurements stay on screen only. Use a different setting from the one used to calibrate.

## What does the recommendation mean?

AimVector compares settings **inside the app**. Whether a recommendation improves your performance in a real game is still an open question. [See the validation plan and v1.0 roadmap](docs/validation.md) or [record a comparison in your game](docs/transfer.csv).

The first block shuffles the settings. The second reverses that order, so each setting has the same average position. That repeats one setting in the middle. The final verification pair is randomized separately.

### How recommendations work

**Have a specific setting in mind?** Enter it in the optional comparison field for two rounds per setting and a separate verification. Leave it blank to try your current setting alongside slower and faster options. **Narrow search** tests closer values around the leader while keeping your starting setting in the comparison. At slider limits you may get fewer candidates.

**Why this result?** shows the score differences. Positive numbers favor the leader. A change needs a lead of at least 1.5 points over the runner-up, two wins over your starting setting and a verification win by more than one point. A loss of over five percentage points of accuracy, inconsistent input capture or a broad slowdown with declining accuracy can veto a switch. [See the exact rules](CHANGELOG.md#v05-beta).

**Repeat with the same setup.** AimVector uses the latest test and up to four earlier assessments matching the profile, starting sensitivity, DPI, FOV, calibration, Roblox settings, scoring weights, polling label and input mode. It counts each session's independent winner. A setting within 5% of the leader's movement gain on the same side of baseline also counts. The starting setting only matches itself. Inconclusive sessions count toward the total. Older versions lack this evidence and are excluded.

A strict majority must support the current winner. High confidence requires at least three unanimous tests and a current lead of four points or more. These labels describe repeatability in the app. After trying a setting in your game, save a **Better**, **Same** or **Worse** note in History. This stays local and does not influence future results.

## Find your game

**Browse the [game and trainer profiles](docs/games.md)**. Click **Find game**, search by title or category and confirm your selection. Each profile keeps independent settings and history. Most new profiles need a measured turn before conversion. The examples are editable starting values.

### Minecraft aiming

Search for **mc** and pick **Java Edition** or **Bedrock Edition**. Open **Training** and try **Strafe duel** for jumping opponents or **Block clutch** for quick downward flicks to square targets. These original aim drills train mouse control without simulating combat damage or block placement.

Java uses sensitivity percent from 0 to 200. Normal is 100%. Enter horizontal FOV, around 102.45° for 70° vertical at 16:9. Bedrock uses measured cm/360. [See conversion assumptions](docs/conversions.md).

## First run

1. Open **Home → Mouse Input Test**. Move the dot, hold left click and release it. Press Esc to return.
2. Click **Start assessment**. Keep **General FPS** or search for your game. Enter your current settings in **Sensitivity Finder**.
3. Allow about five minutes for movement analysis, six blind rounds and verification. Try to be both fast and accurate. The test includes tracking, so remember to hold left click.
4. Read the report before changing anything. If the scores are close, keeping your current sensitivity is a perfectly good result. Your mouse is allowed to win the argument.

Use **Training** for a single drill or **History** to compare earlier sessions. AimVector never edits your game files.

## Inside the range

![Tracking drill with the target moving relative to the center crosshair](docs/media/tracking.gif)

*Tracking in v0.2-BETA with simulated mouse input. Hold left click and keep the moving ring over the center crosshair.*

<details>
<summary>See the five core training drills</summary>

![Training menu showing flicks, micro precision, tracking, target switching and stop control](docs/media/training.png)

</details>

## First assessment and saved data

- New profiles start in **General FPS**. On your first click of **Start assessment** or **Sensitivity Finder**, confirm that mode or choose another. Cancel leaves the choice open. Use the top menu to switch later.
- The previous Universal FPS profile keeps its calibration under the new name. Existing users see their last selected mode in the picker.
- Profiles, the last 50 assessments, the mode choice and sound and animation preferences now share one file. Windows uses `%APPDATA%\AimVector\state.json`. Linux uses `$XDG_DATA_HOME/AimVector/state.json`, normally `~/.local/share/AimVector/state.json`.
- When the file is missing, AimVector imports existing WebView data under the same OS account. The original data stays in place. Close the app before copying the file for backup or transfer.

## Sound and motion

Open Settings to adjust the sound effects volume, preview a hit or disable animations. Zero volume mutes effects. Animations initially follow the system reduced-motion preference. Feedback uses local Web Audio synthesis and has no effect on scoring.

## Linux x64

Extract the tar.gz and run ./AimVector-v0.6.2-BETA-Linux-x64 from the extracted folder. Built on Debian 13 for X11 or XWayland. Install libwebkit2gtk-4.1-0 and libgtk-3-0t64 on Debian 13. The Linux build uses X11 pointer events. Acceleration, scaling and remote input affect the effective DPI, so calibrate locally on the machine you play on. Press Esc to release the pointer.

## Windows x64

Extract the ZIP and launch AimVector-v0.6.2-BETA-Windows-x64.exe alongside WebView2Loader.dll. Windows 10/11 with Microsoft Edge WebView2 Runtime is required. The build is unsigned. No administrator privileges, account, network or game integration is needed.

### Mouse input check

Home → Quick tools → Mouse Input Test opens an untimed standalone check. Press R to clear the count and recenter the dot. Esc returns home. No scores are saved.

Before a new assessment, training drill or movement analysis, move the dot and press and release the left mouse button. When both indicators turn green, the countdown starts automatically. These inputs do not affect your score. Esc opens retry options. The check repeats after an interruption or input mode change.

### Windows input update

Start Training → Tracking. The white crosshair stays centered for FPS drills, and the grid moves when you move the mouse. In Mouse Analysis the crosshair itself moves. Hold left click to turn the reticle yellow. The bottom line reports the input mode and whether movement or a button press was detected.

The window requests unadjusted mouse deltas first, then standard pointer lock. If the runtime rejects both, AimVector uses foreground Windows cursor positions. Press Esc and select Retry in compatibility mode to force that fallback for the rest of the session. Pointer acceleration and display scaling can affect the fallback. Use the same mode throughout an assessment and restart it if you switch modes.

## Mouse polling and game settings

- Check Home for a polling-rate estimate. Windows uses the reported sample rate when exactly one mouse reports a positive value and no other mouse is present. With multiple devices, missing metadata or Linux X11, enter the configured Hz under Settings or Sensitivity Finder. Clear the field and save to restore automatic mode.
- The manual value is shared across profiles. Reports record the rate and its source. Polling rate does not scale sensitivity or affect scoring.
- RIVALS now records the Roblox client setting separately from the experience's hip-fire sensitivity. Recalibrate existing Roblox profiles before converting. Load another experience by name and select the single-slider option if it only uses the Roblox client setting.
- Verified the standard Valorant and CS2 constants against published reference values. Physical rotation tests and hardware polling-rate validation are still pending.

[Conversion math, game settings and source references](docs/conversions.md)

## Starting with General FPS

1. Click **Start assessment**, keep **General FPS** selected and click **Continue**. If you already chose a mode, switch to **General FPS** using the top menu.
2. In your game, aim at a landmark without zooming. Measure how far you move your mouse in centimeters to turn 360° and face the landmark again. Repeat a few times and use the average.
3. In **Sensitivity Finder**, enter your DPI, hip-fire sensitivity, mousepad width, horizontal field of view and measured turn distance. Check the calibration box only if you measured the turn at those settings. For a quick comparison without a measurement, leave it unchecked and choose **Continue estimate** when prompted.
4. Click **Begin movement test**. Move and click to pass the input check, then follow the guides. In blind rounds, click targets, hold left click while tracking and settle on stop targets for 80 ms before firing.
5. Compare the recommendation with your current setting. **Save as profile** updates AimVector only. Apply any change manually in your game, keep DPI fixed and measure another turn to verify the result.

## Limitations

The default General FPS values are examples. The converter assumes constant yaw per sensitivity unit, with 0.07 degrees per count at sensitivity 1 for Valorant and 0.022 for CS2. Minecraft Java uses a cubic curve. Other games use the saved calibration. The range uses a perspective-projected grid and angular targets. Desktop mode simulates gain in app pixels per input count. It cannot predict the exact Windows slider setting.

Scores are relative to a session. Confidence is a heuristic based on repeatability, margin and verification. A close or conflicting result keeps the baseline. Movement bias is measured at the midpoint of traces and cannot identify grip angle. Mouse input is collected during drills only. Saved reports include reduced paths and heatmaps. No settings are changed outside AimVector.

## Development and license

See [Contributing](CONTRIBUTING.md) for build instructions, tests and bug reports. AimVector is released under the [MIT License](LICENSE).
