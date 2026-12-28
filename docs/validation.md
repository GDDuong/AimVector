# Does the recommendation help in a game?

**Evidence status for v0.2-BETA** — Automated checks exercise scoring, UI and simulated mouse input. No physical polling-rate matrix, in-game conversion dataset or controlled transfer study has been published. The following is a proposed protocol. A green test suite cannot tell you who wins a duel.

## 1. Verify the input path

On a local machine, record the build commit, OS, mouse, firmware, DPI, acceleration, display scaling, refresh rate, measured frame rate and capture mode. Test each available combination below. Mark unsupported combinations explicitly.

| Variable | Cases |
| --- | --- |
| Configured polling rate (Hz) | 125, 250, 500, 1000, 2000, 4000, 8000 |
| Display refresh rate (Hz) | 60, 144, 240 |
| Windows | Raw mouse, pointer lock, compatibility |
| Linux | X11, XWayland |

- Independently verify the effective report rate during fast movement with a device-level measurement. A browser event count can include coalesced reports. Compatibility mode samples cursor positions per frame.
- Run ten measured 20 cm sweeps in each direction at slow and fast speeds. Use the DPI tool's 10 cm scale only for 10 cm sweeps. For the 20 cm runs record integrated deltas with an instrumented build and compare against a reference trace. Record median and worst relative error, frame stalls and drift by rate.
- Check 100 measured press/release cycles in the standalone test, holding and releasing during tracking, Esc, focus loss and restart. Record missing clicks, doubled clicks and stuck buttons. Any stuck capture or button needs investigation.
- Separate acceleration and scaling effects from lost input. Publish the raw measurements alongside the device matrix. A remote desktop run only checks the UI.

## 2. Verify physical rotation

For Valorant, CS2 and RIVALS record game build, hip-fire settings, DPI, FOV, input options and any camera modifiers. Disable acceleration where supported. Use a private practice area, a ruler and a fixed landmark.

1. Test low, typical and high settings at two DPIs. Record AimVector's predicted cm/360 before measuring.
2. Measure five turns per direction, keeping the mouse level. Record lifts and redo interrupted turns. For RIVALS calibrate at one setting and test **different** settings so the calibration point cannot validate itself.
3. Compute signed error as 100 × (predicted − measured) / measured. Report median absolute error, range, direction and slider rounding. Repeat on another day. Investigate systematic errors before calling a profile verified.
4. Test scoped settings separately if support is added. Exclude desktop pointer speed from rotation comparisons.

## 3. Test transfer outside AimVector

Pick one repeatable in-game practice scenario and one primary outcome before collecting data. A useful starting point is confirmed hits per minute with accuracy as a guardrail. Fix the weapon, range, difficulty, target behavior, FPS cap, mouse, DPI and FOV.

- **A** is the player's usual setting. **B** is the app's recommendation, frozen before the first game trial. Log unchanged recommendations separately and report how often they occur. Do not repeatedly rerun the finder until it gives a different answer.
- On day one randomly choose ABBA or BAAB. Reverse that sequence on day two. Before each scored block allow equal warm-up, then play three minutes and rest for one minute. Have a helper conceal the numeric setting where practical. Record whether the player could tell which setting was active.
- Use [one row per block](transfer.csv). Keep failed trials with an exclusion reason recorded before comparing scores. Repeat the full pair after interruptions. Record both aim speed and accuracy to catch improvements bought by spamming shots.
- Average each setting within each day, then compute B minus A for that player. Show day-to-day variation, gains, losses and ties. Across players report paired differences and a 95% interval resampling players, not individual shots. Keep results separate by game.
- Before the study, define a practically useful gain and acceptable accuracy loss. Use pilot data to size a separate confirmation study. If the interval still includes no benefit or accuracy deteriorates beyond the guardrail, report the result as inconclusive or harmful as appropriate. A practice-range result alone cannot establish a competitive match benefit.

## Roadmap before v1.0

| Priority | Work | Evidence or deliverable |
| --- | --- | --- |
| Critical | Hardware and game conversions | Publish the two matrices above, including failures |
| High | Order effects | Compare the current mirrored shuffle against balanced permutations across sessions. Log position and avoid adjacent repeats in the alternative schedule |
| High | Multi-session recommendations | Match game, calibration, DPI, FOV and input mode. Compare repeated within-session differences against baseline. Avoid pooling raw scores normalized to different candidate sets. Validate on held-out days |
| High | README previews | Home and training screenshots plus a tracking clip included |
| Medium | History graphs | Plot settings and outcomes by date, highlighting changes of hardware or calibration |
| Low | Automatic updates | Define signed distribution, opt-in behavior and rollback before shipping |
