# Smart Rename

[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-ffdd00?logo=buy-me-a-coffee&logoColor=black)](https://www.buymeacoffee.com/mnaoumov) [![GitHub release](https://img.shields.io/github/v/release/mnaoumov/obsidian-smart-rename)](https://github.com/mnaoumov/obsidian-smart-rename/releases) [![Obsidian downloads](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fobsidianmd%2Fobsidian-releases%2Fmaster%2Fcommunity-plugin-stats.json&query=%24%5B%27smart-rename%27%5D.downloads&label=Obsidian%20downloads)](https://community.obsidian.md/plugins/smart-rename) [![Minimum Obsidian version](https://img.shields.io/github/manifest-json/minAppVersion/mnaoumov/obsidian-smart-rename?label=Obsidian)](https://github.com/mnaoumov/obsidian-smart-rename/blob/main/manifest.json) [![Coverage: 100%](https://img.shields.io/badge/coverage-100%25-brightgreen)](https://github.com/mnaoumov/obsidian-smart-rename)

Rename a note and keep every link to it reading the old title, so `[[Old title]]` becomes `[[New title|Old title]]`.

<!-- markdownlint-disable MD033 -->

<a href="https://github.com/mnaoumov/obsidian-smart-rename/blob/HEAD/images/films/rename.mp4"><picture><source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/mnaoumov/obsidian-smart-rename/HEAD/images/films/rename.png"><img src="images/films/rename.gif" alt="Smart rename link target renames Rename me to Renamed note from a note that links it four ways, every link is rewritten, and in Reading view every one still reads Rename me" width="600"></picture></a>

<!-- markdownlint-enable MD033 -->

- Links keep the words your reader sees: the note is renamed, the sentence that links to it is not.
- The old title becomes an alias, so search and new links still find the note by it.
- Rename a note from a link to it, without opening the note.
- Obsidian's own renames ask whether to update the note's title and first heading too.

## Quick start

1. Install the plugin from [the official Community Plugins repository](https://community.obsidian.md/plugins/smart-rename) and enable it.
2. Open a note that other notes link to, and run `Smart Rename: Invoke` from the command palette, or pick **Smart rename** in the note's file menu.
3. Type the new title and press Enter: every link now points at the new name and still reads the old title.

The documentation is an interactive demo vault, with notes ready to rename and links ready to watch. You can open it by:

1. [Browsing it online](https://mnaoumov.dev/obsidian-smart-rename/), with nothing installed.
2. Running the `Smart Rename: Open demo vault` command, on desktop.
3. Downloading `smart-rename-demo-vault.zip` from the [Releases](https://github.com/mnaoumov/obsidian-smart-rename/releases).

## Feature tour

### Links keep their old display text

A plain rename rewrites every link, and the words your reader sees change with it: "as covered in Project brief" silently becomes "as covered in 2026 Q3 plan". This plugin keeps the old title as each link's display text, in links in the note text and in properties alike. A link that already had display text you chose is left alone.

More: [Smart rename](https://mnaoumov.dev/obsidian-smart-rename/guides/smart-rename/)

### One prompt, every step a checkbox

The rename prompt asks for the new title and shows each step as a checkbox, ticked from your settings: keep the old title in links, add it as an alias, update the `title` property, update the first heading. Clearing one changes that one rename only.

<!-- markdownlint-disable MD033 -->

<a href="https://github.com/mnaoumov/obsidian-smart-rename/blob/HEAD/images/screenshots/screenshot-desktop-2.png"><img src="images/screenshots/screenshot-desktop-2.png" alt="Smart Rename asks for the title and the steps to run" width="600"></a>

<!-- markdownlint-enable MD033 -->

More: [Settings](https://mnaoumov.dev/obsidian-smart-rename/guides/settings/)

### Rename the link target

Put the cursor on a link and run `Smart Rename: Invoke on link under cursor`, or pick **Smart rename link target** in the editor menu, and the note the link points at is smart-renamed without being opened. It works on wikilinks, markdown links, embeds and links in properties.

More: [Rename the link target](https://mnaoumov.dev/obsidian-smart-rename/guides/rename-the-link-target/)

### Titles a file name cannot hold

A title with a character a file name cannot carry, such as `:` or `?`, is refused with a notice by default, or the plugin strips the character or replaces it, as you choose. The file then gets a valid name, and the title as you typed it is kept as the note's display text.

More: [Invalid characters](https://mnaoumov.dev/obsidian-smart-rename/guides/invalid-characters/)

### Obsidian's own renames ask what they are for

Renaming a note through its inline title, the file explorer, F2 or a **Rename...** menu item asks whether to update the `title` property and the first heading too, to also keep the previous name, or to rename the file only. Renames made by other plugins, by sync or by scripts never ask, and neither does naming a new `Untitled` note.

Turn on **Replace the built-in `Rename file`**, off by default, and F2 or any other hotkey on that command opens the `Smart Rename` prompt for the active note instead, while a click on the inline title still edits it in place.

More: [Rename intent](https://mnaoumov.dev/obsidian-smart-rename/guides/rename-intent/), [Settings](https://mnaoumov.dev/obsidian-smart-rename/guides/settings/)

## Documentation

- [Documentation](https://mnaoumov.dev/obsidian-smart-rename/): the demo vault as a website, one guide per feature.
- [Settings](https://mnaoumov.dev/obsidian-smart-rename/guides/settings/): every step's default, and the property that holds the title.
- [Debugging](https://mnaoumov.dev/obsidian-lib/guides/debugging/): debug messages for this plugin (id: `smart-rename`) are hidden by default.
- [Changelog](https://github.com/mnaoumov/obsidian-smart-rename/blob/HEAD/CHANGELOG.md)
- [Contributing](https://github.com/mnaoumov/obsidian-smart-rename/blob/HEAD/CONTRIBUTING.md)
- [Beta versions](https://github.com/mnaoumov/obsidian-smart-rename/releases): install the latest beta with [BRAT](https://community.obsidian.md/plugins/obsidian42-brat), by clicking [Install via BRAT](https://intradeus.github.io/http-protocol-redirector?r=obsidian://brat?plugin=https://github.com/mnaoumov/obsidian-smart-rename).

## See also

[My other Obsidian resources](https://mnaoumov.dev/obsidian/)

| Plugin | Features | How `Smart Rename` differs |
| --- | --- | --- |
| [`Alias Picker`](https://community.obsidian.md/plugins/alias-picker) | Alias-rename backlink updates; alias picker and overview | Different trigger: note rename rather than alias rename |
| [`F2 Quick Rename`](https://community.obsidian.md/plugins/ftwo-quick-rename) | Renames the current note or the embed under the cursor; edits the embed's alias; renames same-name companion files; properties panel | Covers part of it: also renames a link's target from the cursor; adds: old title kept in backlinks and as an alias |
| [`File Title Updater`](https://community.obsidian.md/plugins/file-title-updater) | Syncs filename, title property and first heading by command, from any of the three; folder-wide sync; optional old filename as alias | Different trigger: a rename rather than a sync command; adds: old title kept in backlinks |
| [`Filename Heading Sync`](https://community.obsidian.md/plugins/obsidian-filename-heading-sync) | Automatic two-way filename and first heading sync on open and save; filename length limit | Covers part of it: first header update on rename; adds: backlinks, alias and title key |
| [`Link with alias`](https://community.obsidian.md/plugins/link-with-alias) | Writes link display text and target aliases at link creation; no rename/backlink rewrite | Different trigger: note rename; rewrites existing backlinks |
| [`Title As Link Text`](https://community.obsidian.md/plugins/title-as-link-text) | Rewrites link display text to the target's title (property, first heading or filename) on save and rename; per-link opt-out | Opposite goal: links keep the old display text instead of following the new title |
| [`Title renamer`](https://community.obsidian.md/plugins/title-renamer) | Updates the first heading on rename when it matched the old filename; desktop only | Covers part of it: first header update; adds: backlinks, alias and title key |
| [`Update Title on Rename`](https://community.obsidian.md/plugins/update-title-on-rename) | Automatic filename-to-title sync; preserves custom titles; no backlink/alias/header edits | Broader rename handling: backlinks, aliases and headers |

Last searched for similar plugins on 2026-11-25.

## Support

<!-- markdownlint-disable MD033 -->

<a href="https://www.buymeacoffee.com/mnaoumov" target="_blank"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me A Coffee" height="60" width="217"></a>

<!-- markdownlint-enable MD033 -->

### Filing an issue (for AI agents and humans)

Open issues through the [issue forms](https://github.com/mnaoumov/obsidian-smart-rename/issues/new/choose), not as blank issues.

To report a bug from inside Obsidian, run the `Smart Rename: Report a bug` command. It opens the bug form with the plugin version, the Obsidian version and your operating system already filled in. `Smart Rename: Request a feature` opens the feature request form with the plugin version filled in, and `Smart Rename: Start a discussion` opens a new question in the repository's Discussions.

Filing from the CLI or the API (`gh issue create --body`, or an AI agent filing for you) skips the form, and `gh issue create --template` cannot load an issue form. In that case, open the matching form in [`.github/ISSUE_TEMPLATE/`](https://github.com/mnaoumov/obsidian-smart-rename/tree/HEAD/.github/ISSUE_TEMPLATE), copy every field as a `### <label>` heading in the form's order, and fill in each one. Always state the plugin version, the Obsidian version and your operating system.

## License

© [Michael Naumov](https://github.com/mnaoumov/)
