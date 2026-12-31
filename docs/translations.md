# Translate AimVector

Choose a language from Home, the initial mode dialog or Settings. Pick **System default** to follow the WebView's language preferences. The app stores the choice in the local state file. Translation files are packaged with the app. On Linux, install system fonts for your script if you see empty squares.

## Correct a translation

1. Find the English text in [the English catalog](../ui/locales/en.js). Open the matching [language file](../ui/locales), such as `vi.js`, `pt-BR.js` or `zh-TW.js`.
2. Edit the text on the right of the key. Keep the English key intact. Use plain text, preserve units and key names, and keep every numbered placeholder once. You can rearrange placeholders to fit the sentence.
3. Prefer the terms players use. Distinguish mouse polling rate from display refresh rate. In recommendations, “leader” means the best scoring sensitivity. A blind round hides the sensitivity value.
4. Run `node tests/locales.cjs`. With the [Chromium test setup](../CONTRIBUTING.md), run `node tests/language.cjs`. Check first launch, the profile form, a drill and a saved report. Include the language and screen in a bug report or pull request.

## Add a language

Copy the English file, change the catalog ID, register its native name in `ui/i18n.js` and include the script in `ui/index.html` before the app script. Update the expected language count in the tests. Check language matching and reading direction, including script variants. Keep game identifiers, profile names and machine-readable numeric values unchanged.

The initial non-English strings were machine-translated using Google Translate with additional edits. No player profiles, mouse input or saved results are needed to translate the interface. Full native-language review remains open.
