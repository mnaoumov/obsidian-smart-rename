# Smart rename

`Smart Rename` renames the **active note** and rewrites its backlinks so their **display text keeps showing the old title**. A plain rename would change the visible link text to the new name; `Smart Rename` turns `[[Old title]]` into `[[New title|Old title]]` so the reader still sees what you originally wrote.

## Try it

First, open [Rename me](<./Materials/01 Smart rename/Rename me.md>) (the note this demo renames) and start the rename - the button does both:

```codescript-toolkit-button
---
caption: Open "Rename me" and start the rename
---
await require('/demoSetup.ts').startRename(app);
```

Manual equivalent: open that note, then run `Smart Rename: Invoke` from the Command Palette, or right-click the note in the file explorer and choose the smart rename option.

Then:

1. Type a new title - for example `Renamed note` - and confirm.
2. Open [References/Note A](<./Materials/01 Smart rename/References/Note A.md>) and [References/Note B](<./Materials/01 Smart rename/References/Note B.md>). Their links now point at the new note, but still **display** the old title.

Renaming is destructive, so trying a second variation normally means undoing the first by hand. This puts all three notes back exactly as they shipped:

```codescript-toolkit-button
---
caption: Reset the demo notes
---
await require('/demoSetup.ts').resetDemo(app);
```

Manual equivalent: rename the note back and undo the link rewrites in both referencing notes.

## Choosing the steps for one rename

The rename prompt carries a checkbox for each of the five steps that run after the file itself is renamed. Each starts ticked or unticked according to its setting in [04 Settings](<./04 Settings.md>), and a change applies to **that rename only** - nothing is written back to the settings.

| Checkbox | Shortcut | Unticked, it skips |
| --- | --- | --- |
| Keep old title in note links | `Alt+1` | keeping the old title as display text in ordinary note links |
| Keep old title in property links | `Alt+2` | keeping the old title as display text in links inside properties |
| Add old title as alias | `Alt+3` | adding the old title to the renamed note's `aliases` |
| Update title key | `Alt+4` | updating the title property (`title`, or the key set in **Title key**, which the checkbox then names) |
| Update first header | `Alt+5` | updating the note's first header |

The last three apply to markdown notes only, so they are shown disabled when the file being renamed is anything else.

Try it: start the rename again, untick **Add old title as alias**, and confirm with `Renamed note`. The renamed note has no `aliases` in its properties, while both referencing notes still display the old title - that checkbox stayed ticked.

## What it preserves

- **Note links**
  - a bare `[[Rename me]]` becomes `[[Renamed note|Rename me]]`, keeping the old text visible (controlled by the note-links setting in [04 Settings](<./04 Settings.md>)).
- **Links in properties**
  - links inside properties (the YAML frontmatter at the top of the note) get the same treatment (controlled by the property-links setting).
- **The first header and a title key**
  - optionally kept in sync with the new name (see [04 Settings](<./04 Settings.md>)).
- **The old title as an alias**
  - added to the renamed note unless the prompt's alias checkbox is unticked.

Renaming to a title that contains characters Obsidian cannot use in a filename is handled separately - see [02 Invalid characters](<./02 Invalid characters.md>).

## Every link form, before and after

The five ways a note can be linked, and what renaming `OldName` to `NewName` does to each. Start with `OldName.md`:

```markdown
This is a note `OldName.md` that is going to be renamed to `NewName.md`.
```

and `OtherNote.md` linking to it five different ways:

```markdown
This note references

1. Wikilink [[OldName]]
2. Wikilink with the same display text [[OldName|OldName]]
3. Wikilink with a custom display text [[OldName|Custom display text]]
4. Markdown link [OldName](OldName.md)
5. Markdown link with a custom display text [Custom display text](OldName.md)
```

Invoke the command with `NewName` as the new title, and you get `NewName.md` — carrying the old title as an alias, so anything still searching for it finds it:

```markdown
---
aliases:
  - OldName
---

This is a note `OldName.md` that is going to be renamed to `NewName.md`.
```

and `OtherNote.md`:

```markdown
This note references

1. Wikilink [[NewName|OldName]]
2. Wikilink with the same display text [[NewName|OldName]]
3. Wikilink with a custom display text [[NewName|Custom display text]]
4. Markdown link [OldName](NewName.md)
5. Markdown link with a custom display text [Custom display text](NewName.md)
```

Links **1, 2 and 4** are the ones this plugin exists for: each was displaying `OldName`, and each still does. Links 3 and 5 already had display text you chose yourself, so they are left alone — a plain Obsidian rename would have been correct for those two all along.
