# Start here

%% docs-site: vault-only %%

Welcome to the [Smart Rename](https://github.com/mnaoumov/obsidian-smart-rename/) demo vault.

%% docs-site: end %%

When you rename a note, Obsidian normally rewrites every link to point at the new name - and the visible text changes with it. `Smart Rename` instead preserves the old title as the link's display text, so your notes keep reading the way you wrote them. It also handles invalid characters, the first header, and the title property (one of the note properties, the YAML frontmatter at the top of the note).

**How to try it:** open [01 Smart rename](<./01 Smart rename.md>) and press its first button - it opens [Rename me](<./Materials/01 Smart rename/Rename me.md>) and starts the rename. Type a new title, then look at [References/Note A](<./Materials/01 Smart rename/References/Note A.md>) and [References/Note B](<./Materials/01 Smart rename/References/Note B.md>) - the links still show the old title.

%% docs-site: vault-only %%

Because renaming is destructive, every walkthrough has a **Reset the demo notes** button that puts all three notes back exactly as they shipped, so you can try each variation from a clean start.

%% docs-site: end %%

## Features

- [01 Smart rename](<./01 Smart rename.md>)
- [02 Invalid characters](<./02 Invalid characters.md>)
- [03 Rename the link target](<./03 Rename the link target.md>)
- [04 Settings](<./04 Settings.md>)
- [05 Rename intent](<./05 Rename intent.md>)

## Materials

`Materials/` holds the notes the walkthroughs operate on, one folder per note that needs them — `Materials/01 Smart rename/` has the note you rename and the two notes linking to it, which is the whole demonstration, and `Materials/03 Rename the link target/` has a note whose links are the thing you act on. Expect its contents to change as you follow the steps: renaming things is the point.
