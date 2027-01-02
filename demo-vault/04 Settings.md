# Settings

Open **Settings -> Community plugins -> `Smart Rename`** to configure the plugin. Each option below lists the setting key stored in the plugin's `data.json`.

The five post-rename steps - the two display-text options, the alias, the title key and the first header - each also have a checkbox in the rename prompt itself, pre-ticked from the value set here. Changing a checkbox applies to that one rename and is never written back, so the settings below are the defaults rather than the last word; see [01 Smart rename](<./01 Smart rename.md>).

The two title options are the ones worth seeing rather than reading - turn both on, run a rename from [01 Smart rename](<./01 Smart rename.md>), and watch the note's first header and `title` property follow the new name:

```codescript-toolkit-button
---
caption: Also update the first header and the title key
---
await require('/demoSetup.ts').changeSettings(app, { shouldUpdateFirstHeader: true, shouldUpdateTitleKey: true });
```

Manual equivalent: turn on **Should update first header** and **Should update title key** below.

```codescript-toolkit-button
---
caption: Restore every setting this vault changes
---
await require('/demoSetup.ts').changeSettings(app, { invalidCharacterAction: 'Error', replacementCharacter: '_', shouldStoreInvalidTitle: true, shouldUpdateFirstHeader: false, shouldUpdateOnlyMatchingTitle: true, shouldUpdateTitleKey: false, titleKey: 'title' });
```

Manual equivalent: set **Invalid characters action** back to *Error*, **Replacement character** to `_`, **Should store invalid title** on, both title options off, **Should update only matching title and header** on, and **Title key** to `title`.

## Built-in commands

- `shouldReplaceRenameFile`
  - off by default. On: F2 and any other hotkey on Obsidian's `Rename file` command open the `Smart Rename` prompt for the active note, and the built-in command leaves the command palette. **Settings -> Hotkeys** still lists it, so its hotkeys can be seen and changed there. A click on the inline title does not go through the command, so it still edits the title in place, and asks the rename intent when that is on. When the setting is off, the plugin offers it once in a notice; any answer to that notice is remembered under `__obsidianLib.coreCommandReplacement`.

## Invalid characters

- `invalidCharacterAction`
  - how to process invalid characters in the new title: show an error, remove them, or replace them.
- `replacementCharacter`
  - the character used to replace invalid characters (only when the action is *Replace*).
- `shouldStoreInvalidTitle`
  - keep the original, invalid title as the note's display text; if disabled, the sanitized version is stored.

## Rename intent

- `shouldAskRenameIntent`
  - ask the rename intent when a note is renamed through Obsidian itself; see [05 Rename intent](<./05 Rename intent.md>).
- `shouldSaveLastRenameIntent`
  - preselect the choice made last time in the rename intent dialog instead of syncing to title/H1. The dialog's own checkbox changes it too.
- `lastRenameIntent`
  - the choice made last time, stored while `shouldSaveLastRenameIntent` is on: `SyncTitleAndHeading`, `StorePreviousName` or `RenameOnly`.

## Title

- `shouldAddOldTitleAsAlias`
  - add the old title as an alias of the renamed note, so searches and links using it still resolve.
- `shouldUpdateFirstHeader`
  - also update the first header of the note.
- `shouldUpdateTitleKey`
  - update the title key in the note's properties (the YAML frontmatter at the top of the note), adding it when the note has none.
- `titleKey`
  - the property that holds the note title, `title` by default. Set it to `name`, `heading` or a key in your own language when your vault keeps the display title there. The rename prompt checkbox names it, for example **Update name key**. Left empty, it falls back to `title`.
- `shouldUpdateOnlyMatchingTitle`
  - on by default: update the first header and the `title` key only while they still show the old title, so a custom value is left alone. A note `Domain-driven Design (book)` whose first header is `# Domain-driven Design` keeps that header when renamed. A value holding characters the old file name could not, which `shouldStoreInvalidTitle` stores, still counts as the old title. Turn it off to overwrite both every time.

## Previous display text

- `shouldPreservePreviousDisplayTextInNoteLinks`
  - keep the old title as display text in ordinary note links.
- `shouldPreservePreviousDisplayTextInFrontmatterLinks`
  - keep the old title as display text in links inside properties.

## Other

- `shouldSupportNonMarkdownFiles`
  - make the command and context menu available for non-markdown files too.

## Commands and menus

The last section of the settings tab governs the two context-menu entries: `Smart rename` in the file menu and `Smart rename link target` in the editor menu. It is stored under `__obsidianLib.commandSwitches`:

- `hiddenCommandIds`
  - the commands taken out of the context menus. Empty by default. Turn a command's switch off to take its entry out, or click **Hide all** to take out both; **Reset** puts them back. A hidden command still runs from the Command Palette and its hotkeys.
- `shouldAddCommandsToSubmenu`
  - on or off. Off by default: each entry is in the menu itself. On: the file-menu entry moves into a submenu named after the plugin. The editor-menu entry stays where it is, because it shares the editor menu's selection group with other items.
