# Sensitivity and hardware references

## Hip-fire rotation

AimVector matches physical horizontal rotation. For a linear camera, let **yaw** mean degrees per mouse count at sensitivity 1. There are 2.54 cm per inch, so a full turn takes `914.4 / (DPI × sensitivity × yaw)` centimeters. To match that turn, multiply the source sensitivity by the ratio of the source and target `DPI × yaw` products.

| Profile | Yaw | Horizontal FOV at 16:9 | Evidence |
| --- | ---: | ---: | --- |
| Valorant | 0.070 | 103° | [Aiming.Pro game data](https://www.aiming.pro/mouse-sensitivity-calculator), [Sensgod conversion](https://www.sensgod.com/mouse-sensitivity-converter/valorant) |
| CS2 | 0.022 | 106.26° | [Aiming.Pro game data](https://www.aiming.pro/mouse-sensitivity-calculator), [Total CS m_yaw reference](https://totalcsgo.com/commands/myaw) |

At 800 DPI, 0.4 Valorant maps to 1.272727 CS2 at 800 DPI or 0.636364 at 1600 DPI. Each yields about 40.82 cm per turn. This assumes default CS2 m_yaw. FOV changes the appearance of movement. It does not enter this conversion. Check the actual horizontal FOV at your aspect ratio. Zoom, custom yaw, acceleration and nonlinear sliders require separate measurements. These are online reference checks, not physical game tests.

## Roblox and RIVALS

Roblox documents [client camera sensitivity](https://create.roblox.com/docs/reference/engine/classes/UserGameSettings#MouseSensitivity) from 0 to 4 and a separate [mouse delta scale](https://create.roblox.com/docs/reference/engine/classes/UserInputService#MouseDeltaSensitivity) for experiences. AimVector needs a positive value for turn calibration. The engine documentation does not establish how RIVALS implements its own slider.

1. Save the client setting and the experience hip-fire setting separately. Record a measured turn at those settings and your DPI. A changed client setting invalidates the previous calibration.
2. For RIVALS, leave the client setting fixed. The measured distance already includes its effect. Multiplying by the client setting again would double-count it. The converter estimates a change in the experience slider using a linear approximation around the measured point.
3. For another experience without its own slider choose the single-slider option. Measure that experience separately. Avoid transferring one experience's calibration to another.
4. Validate at a second setting in the game. At constant DPI, doubling the selected slider should halve the turn distance if the approximation holds. If it fails, use the desired physical distance as the target and adjust manually.

## Polling rate

[Microsoft's device metadata](https://learn.microsoft.com/en-us/windows/win32/api/winuser/ns-winuser-rid_device_info_mouse) describes dwSampleRate as data points per second and cautions that some mice do not support it. A positive value can be stale or differ from the active USB rate. The app queries device metadata only, without saving device IDs. X11 events, cursor sampling and WebView frame timing cannot reliably establish a hardware polling rate. Use the manual field when necessary. A [separate hardware test](validation.md) is needed to measure delivered reports.

## Minecraft Java Edition

With sensitivity expressed as a percentage p, the standard unmodified Java model uses `1.2 × (0.2 + 0.003 × p)³` degrees per count. At 100%, this gives 0.15 degrees per count and 7.62 cm/360 at 800 DPI. Zero percent still rotates. The converter takes the cube root for the reverse direction. Use the nearest available slider setting and recheck your turn. Cinematic camera, zoom and mods may change the result. Bedrock uses a separate measured profile.

## osu! mouse input

The [osu! framework mouse handler](https://github.com/ppy/osu-framework/blob/master/osu.Framework/Input/Handlers/Mouse/MouseHandler.cs) multiplies relative movement by the selected sensitivity. The default is 1× with a 0.1–10 range and 0.01 precision. AimVector uses the same multiplier on the mouse deltas delivered to the app, then draws a moving cursor.

The [stable options wiki](https://osu.ppy.sh/wiki/en/Client/Options) documents a 1× default and raw input. The [configuration reference](https://osu.ppy.sh/wiki/en/Client/Program_files/User_configuration_file) lists MouseSpeed and RawInput. These sources do not establish identical client behavior. AimVector uses one **osu!** profile for both clients as an approximation. Tests and history are shared. Use raw or relative mouse input. Absolute tablet input is unsupported.

For a DPI change with unchanged resolution, scaling and input path, use `new multiplier = old multiplier × old DPI / new DPI`. Converter rounds to two decimal places. Mouse acceleration, scaling and cursor capture can change the result. A cursor has no cm/360 equivalent.

To verify, place the cursor near one side of the playfield, mark the mouse position and move a short measured distance without touching a screen edge. Repeat at the second DPI with the suggested multiplier. Compare the cursor displacement in each client separately. The drills test cursor accuracy and control. They do not reproduce beatmaps or timing judgments.
