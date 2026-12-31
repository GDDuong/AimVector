# Changelog

## v0.6.2-BETA

**We lost 78 profiles and found the circles.**

### osu! joins the range

- Search for **osu!**, **osu!lazer** or **osu!stable**. All three lead to one mouse profile called **osu!**. The current framework uses a multiplier on relative mouse movement. The stable wiki documents a 1× default and raw input. We could not verify a separate stable formula, so treat stable results as estimates.
- Aim with a moving cursor in the existing drills. Enter a multiplier from 0.10× to 10.00× in 0.01 steps. Try blind comparisons, save results and pin the profile to Home. No camera calibration or FOV required.
- Select osu! on both sides of Converter to change DPI at the same resolution. For example, 1.20× at 800 DPI becomes 0.60× at 1600 DPI. Mixing cursor and FPS rotation settings is blocked.
- The profile models relative mouse movement. Tablet mapping, beatmaps and rhythm scoring are outside this release. Keep display scaling and resolution fixed and check the cursor travel in your client.

### A shorter game list

- Removed 78 entries from the pickers, including story campaigns, mixed survival games and many older franchise releases. Kept Minecraft, Roblox RIVALS, aim trainers, competitive shooters and selected action games with frequent precision aiming.
- The picker now offers 81 entries including General FPS, General Desktop and Custom. See the [full catalog](https://github.com/GDDuong/AimVector/blob/v0.6.2-BETA/docs/games.md).
- Retained games keep their original profile IDs. Retired entries disappear from favorites and search, while their saved data stays in the local file under the existing history limits. If the last active game was retired, startup falls back to General FPS.
- Added checks for retired profiles, preserved settings, search aliases, cursor movement and DPI conversion. Added osu! guidance in all 17 languages.

## v0.6.1-BETA

**Your mouse still speaks DPI. AimVector now speaks 17 languages.**

### Pick your language

- Choose a language on Home, in the first assessment dialog or in Settings. Switch immediately without restarting. The choice is saved alongside your existing local preferences.
- **System default** follows the supported language preferences reported by the desktop WebView. English is the fallback. Chinese includes Simplified and Traditional variants.
- Choose English, Vietnamese, Simplified Chinese, Spanish, Brazilian Portuguese, Russian, Japanese, Korean, French, German, Turkish, Indonesian, Thai, Polish, Traditional Chinese, Italian or Arabic.

### Inside the app

- Translated navigation, profile setup, mouse checks, drill prompts, conversion guidance, reports and recommendation explanations. Arabic uses a right-to-left layout.
- Sensitivity displays and history dates follow your locale. Copied sensitivities use a decimal point for game input. Changing language leaves saved profiles, test history and scoring unchanged.
- Language packs ship with both desktop builds. No internet connection or translation service is needed while using AimVector.

### Help improve translations

The initial translations used Google Translate with additional terminology edits. Native-speaker review is welcome, especially for gaming terms and longer instructions. Some technical messages may still appear in English. See the [translation guide](https://github.com/GDDuong/AimVector/blob/v0.6.1-BETA/docs/translations.md) for the file format and automated checks.

## v0.6-BETA

**Your crosshair got a wardrobe. The hitboxes stayed put.**

### Quick setup

- Click **☆ Favorite** next to Find game to pin your current profile to Home. Click the star again to remove it without deleting settings or history.
- Pick a shortcut under **Quick setup** to open Sensitivity Finder with that profile's saved settings. Check your DPI and calibration before starting. Roblox experiences get separate shortcuts, including RIVALS.

### Appearance & aim

- Open Settings to choose Midnight, Plum or Graphite with a Mint, Sky, Lavender or Peach accent.
- Switch between a cross, dot and ring. Set crosshair size from 50% to 175% and choose separate crosshair and target colors. Stronger outlines and fill can help targets stand out.
- See changes in a live preview using the same drawing code as the drills. Appearance saves locally. Reset appearance leaves profiles, favorites, history and audio alone. Hitboxes, movement gain and scoring stay unchanged.

### Check the math

- Expand **Check in game** under a valid conversion. Enter three measured turns for the target setup. Compare their median against the predicted cm/360, with a percentage difference and the spread between shortest and longest turns.
- Measurement entries are temporary. Changing conversion inputs clears them. No measurements overwrite your calibration.
- Added automated checks for known Valorant, CS2 and Minecraft Java values, calibrated Roblox scaling and conversions across different DPI settings. Tests also cover saved favorites, appearance controls and the in-game measurement form.

The math checks do not establish that a specific game implements the assumed camera model or that a recommendation improves aim. See the [validation protocol](https://github.com/GDDuong/AimVector/blob/v0.6-BETA/docs/validation.md) for physical and in-game comparisons.

## v0.5-BETA

**Your sensitivity is innocent until proven guilty.**

### A second opinion for your mouse

- The leader must clear a 1.5-point gap over the runner-up, beat the starting setting in both blind blocks and win a separate verification by more than one point. When the starting setting leads, the runner-up challenges it.
- Keep your current setting if accuracy drops by more than five percentage points in the blind average or verification. A change of input mode during scored rounds also calls for a retest.
- If most settings lose more than five percentage points of accuracy and more than 10% of speed on repeat, the report suggests a break. This is a warning about declining performance, not a fatigue diagnosis.

### Does it hold up tomorrow?

- Compare the current test with up to four earlier matching assessments. Each session casts one vote based on its own results. A split decision keeps your starting setting. High confidence requires unanimous support from at least three sessions and a four-point lead in the latest test.
- Open **Why this result?** to see the gap, both blind comparisons, verification and the number of supporting sessions. Older reports remain readable and stay out of the vote.
- Record **Better**, **Same** or **Worse** after trying the recommendation. You can change or clear this local note at any time. It never changes your score.

### Two ways to narrow it down

- Enter one optional challenger in Sensitivity Finder for four blind rounds plus verification. Leave it empty for the usual automatic search.
- Choose **Narrow search** from a report to test closer settings around the leader. The first follow-up uses a factor of 1.10, then 1.05. Your starting setting stays in the test. Java Edition uses its curved sensitivity scale.

These rules estimate performance in AimVector. Physical mouse testing and controlled in-game comparisons are still open. Apply settings manually and keep DPI fixed when checking the result.

## v0.4-BETA

**Yes, you can train for Minecraft. The ground is a target now.**

### Find your game

- Search 152 new profiles by title or category with **Find game**, in the first assessment picker or on either side of the converter. Try “mc”, “battle royale” or “arena”.
- Save different sensitivity, DPI, FOV, calibration and reports for each game. The six original mode slots retain their IDs. General FPS stays the default.
- Seven categories give different weights to accuracy, speed, tracking, stopping and consistency.

### Minecraft

- **Java Edition** uses the 0–200% sensitivity scale. Trial settings account for its nonlinear rotation curve. The converter flags out-of-range results.
- **Bedrock Edition** has a separate measured-turn profile. Use your own hip-fire turn distance.
- **Strafe duel** adds reversals and jumps to tracking practice. **Block clutch** alternates upper markers and downward flicks to square targets. Both are 60-second practice drills for either edition, separate from the scored assessment.

### Before you play

The other new profiles estimate changes using your measured turn distance. They do not read game files. Verify results in-game, especially with acceleration, zoom or nonlinear sliders. Physical game and hardware validation is still pending.

Extract into a new folder and keep your existing app data. Windows requires WebView2 and the included DLL. The Linux build targets Debian 13 with GTK 3, WebKitGTK 4.1 and X11 or XWayland. Both packages are unsigned.

## v0.3-BETA

**Two sliders walk into a Roblox game**

This release gives the polling and calibration changes from the final v0.2 refresh their own version. If you already installed that refresh, your settings and scores carry over.

### Mouse polling and game settings

- Check Home for a polling-rate estimate. Windows uses the reported sample rate when exactly one mouse reports a positive value and no other mouse is present. With multiple devices, missing metadata or Linux X11, enter the configured Hz under Settings or Sensitivity Finder. Clear the field and save to restore automatic mode.
- The manual value is shared across profiles. Reports record the rate and its source. Polling rate does not scale sensitivity or affect scoring.
- RIVALS now records the Roblox client setting separately from the experience's hip-fire sensitivity. Recalibrate existing Roblox profiles before converting. Load another experience by name and select the single-slider option if it only uses the Roblox client setting.
- Verified the standard Valorant and CS2 constants against published reference values. Physical rotation tests and hardware polling-rate validation are still pending.

### Upgrading

Extract the new archive into its own folder. Keep WebView2Loader.dll next to the Windows executable. Linux requires GTK 3, WebKitGTK 4.1 and X11 or XWayland. The builds are unsigned. The app keeps using the same AimVector data folder, so there is no need to move your history.

## v0.2-BETA

**Mouse polling and Roblox calibration**

*Now you can hear the miss*

Your aim has a sound department. It also has a mute button.

### First assessment and saved data

- New profiles start in **General FPS**. On your first click of **Start assessment** or **Sensitivity Finder**, confirm that mode or choose another. Cancel leaves the choice open. Use the top menu to switch later.
- The previous Universal FPS profile keeps its calibration under the new name. Existing users see their last selected mode in the picker.
- Profiles, the last 50 assessments, the mode choice and sound and animation preferences now share one file. Windows uses `%APPDATA%\AimVector\state.json`. Linux uses `$XDG_DATA_HOME/AimVector/state.json`, normally `~/.local/share/AimVector/state.json`.
- When the file is missing, AimVector imports existing WebView data under the same OS account. The original data stays in place. Close the app before copying the file for backup or transfer.

### Sound effects

- Hear separate cues for button taps, mouse presses, countdown ticks, the start signal, hits, misses and round completion.
- Open **Settings → Sound & motion** to preview a hit, adjust volume or mute effects at zero. The initial setting is 35%.
- Effects are synthesized locally with Web Audio. There are no sound packs to download or accounts to create.

### Visual feedback

- Follow the countdown ring and watch the input check respond to clicks. Hits and misses produce short mint and orange ripples.
- Menus, cards and dialogs ease into view. The home graphic has a subtle breathing animation.
- Animation defaults follow the system reduced-motion preference. Change the toggle independently of sound. Both preferences persist locally.

### Upgrading from v0.1 or an earlier v0.2 build

- Extract the new archive into a separate folder. Use the same OS account and keep the app data to retain profiles and history. Import runs automatically on first launch.
- The scoring model, target positions and input checks are unchanged. Regression coverage now includes audio activation, muting and saved animation preferences.

### Compatibility

Choose the Windows x64 ZIP for Windows 10/11 with WebView2. Keep the DLL beside the executable. The Linux x64 tarball targets Debian 13 with GTK 3, WebKitGTK 4.1 and X11 or XWayland. Both builds are unsigned. Physical audio playback, high polling rates and game-specific calibration still need hardware testing.

## v0.1-BETA

**Is this thing on?**

The mouse gets a sound check before the player gets a score. If it fails, the clock waits.

### Find a sensitivity

- Compare 80%, 100% and 125% of your starting sensitivity in six blind rounds. Each setting gets two turns, then a shorter head-to-head check tests the result.
- Measure accuracy, successful hits per second, tracking, stopping and consistency. If the result is close or the leader loses verification, keep your current setting and retest.
- Choose Desktop, Valorant, CS2, Roblox RIVALS, Universal FPS or Custom. Save different Roblox experiences separately. Use a measured hip-fire turn for RIVALS.
- Inspect movement paths, drift, a heatmap and speed versus accuracy. Profiles and up to 50 assessments stay in local WebView storage.

### Practice and input

- Train flicks, micro precision, tracking, target switching and stop control individually.
- Run the untimed **Mouse Input Test** from Home. Move, click, hold and release. Press R to reset or Esc to leave. The pre-drill check ignores practice clicks when scoring.
- Windows tries unadjusted movement, then pointer lock, then a cursor fallback. Press Esc to retry in compatibility mode. Linux uses X11 or XWayland.
- A focus change or resize stops the round. Retry without losing completed rounds.

### Before you play

Extract the Windows x64 ZIP with its DLL together, or unpack the Linux x64 tarball on a system with GTK 3 and WebKitGTK 4.1. Windows needs WebView2. The binaries are unsigned. Recommendations are estimates and never change your game settings. Physical mouse polling rates, refresh rates and exact game conversions still need hardware validation.
