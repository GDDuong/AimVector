# Contributing to AimVector

On Linux install libwebkit2gtk-4.1-dev, libgtk-3-dev, build-essential and pkg-config, then run cargo build --locked --release. On Windows use stable Rust with the Windows MSVC toolchain, Visual Studio C++ Build Tools and WebView2. Run cargo build --locked --release from this directory. The frontend is embedded at build time. With a GNU cross build, include the matching WebView2Loader.dll beside the executable.

Run Rust tests with rustc --test src/score.rs -o score-tests and run the resulting test executable. The frontend test uses Node and Playwright with CHROME set to the installed Chromium executable path. Run node tests/ui.cjs. This test mocks Tauri IPC and simulates a tied assessment. It does not validate native input.

Before relying on results, test actual Windows focus loss, cursor release, input at 125–8000 Hz, physical turn distance at 60/144/240 Hz, and repeatability across sessions. These hardware checks remain outstanding.

## Running the browser checks

From the repository root with Node.js 22 or later and Google Chrome or Chromium installed, run the following commands. On Windows set the CHROME environment variable to the full path to chrome.exe. The default on Linux is /usr/bin/chromium.

```sh
npm install --no-save --package-lock=false playwright@1.62.1
node tests/recommend.cjs
node tests/locales.cjs
node tests/language.cjs
node tests/ui.cjs
node tests/mouse.cjs
```

The mouse suite checks movement, clicks, releases, reset, escape and the transition from the input check to training. Its compatibility test supplies simulated cursor positions. Test changes to capture on a physical mouse as well.

## Reporting a bug

Include your OS and version, AimVector version, profile, exact steps and what happened instead. For input problems, include the mode shown during Mouse Input Test and whether motion, press and release registered. Mention remote desktops and scaling. Remove personal details from screenshots.

## Pull requests

Keep scoring changes separate from cosmetic changes. Include a reproducible test case for scoring or input fixes. For UI changes include before and after screenshots and check reduced motion. Keep packaged builds in GitHub Releases and commit Cargo.lock alongside dependency changes.

## Languages

See the [translation guide](docs/translations.md) for editing language packs, checking placeholders and testing layout.
