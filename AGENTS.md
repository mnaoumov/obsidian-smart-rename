# AGENTS.md

Developer-facing notes for this repo. User-facing documentation is the demo vault (`demo-vault/`) and `README.md`; nothing here is meant for end users.

## Filing an issue (for AI agents and humans)

Open issues through the [issue forms](https://github.com/mnaoumov/obsidian-smart-rename/issues/new/choose), not as blank issues.

Filing from the CLI or the API (`gh issue create --body`, or an AI agent filing for you) skips the form, and `gh issue create --template` cannot load an issue form. In that case, open the matching form in [`.github/ISSUE_TEMPLATE/`](https://github.com/mnaoumov/obsidian-smart-rename/tree/HEAD/.github/ISSUE_TEMPLATE), copy every field as a `### <label>` heading in the form's order, and fill in each one. Always state the plugin version, the Obsidian version and your operating system.

## What the plugin does

Renames a note and rewrites its backlinks so each one **keeps displaying the old title** — `[[Old]]` becomes `[[New|Old]]`. A link that already carried display text the author chose is left alone, because a plain Obsidian rename was always correct for those.

## Layout

- `src/main.ts` — the entry point Obsidian loads; everything else hangs off `src/plugin.ts`.
- `src/smart-rename-component.ts` — the whole feature: validation, the prompt, the queued rename, and the five post-rename steps.
- `src/command-handlers/` — one handler per command (`invoke`, `invoke-on-link`).
- `src/plugin-settings.ts` / `-component.ts` / `-tab.ts` — the settings class, its persistence and its tab.
- `src/link-target.ts`, `src/invalid-character*.ts`, `src/title-key.ts` — the supporting concerns; `resolveTitleKey` is the one place the `Title key` setting falls back to `title`, read by both the title step and its prompt checkbox label.
- `src/rename-intent-hooks-component.ts` / `rename-intent-modal.ts` / `rename-intent.ts` — the rename intent: Obsidian's own rename surfaces ask what a rename is for.

## The documentation site is the demo vault

`https://mnaoumov.dev/obsidian-smart-rename/` is built from `demo-vault/` by `npm run docs:build` (`buildPluginDocsSite` from `@mnaoumov/obsidian-dev-toolkit/docs-site/plugin-docs-site`, configured in `scripts/docs-site-config.ts`), and deployed by `.github/workflows/build-pages.yml` on each release or a dispatch on `main`. A numbered vault-root note becomes `guides/<slug>/` with its number dropped (`03 Rename the link target.md` is `guides/rename-the-link-target/`), `00 Start.md` is the home page, and other notes are pages under `vault/`. Renaming a numbered note therefore moves its URL, which the README links to. The generated pages under `docs/src/content/docs/` are gitignored.

## Non-obvious design decisions

**The post-rename steps are per-rename, not per-setting.** `smartRename` seeds a mutable `PostRenameSteps` object from the settings and hands it both to the prompt's checkbox strip (which mutates it) and to the queued operation (which captures it). Nothing is written back to `data.json`: a checkbox scopes to one rename, and capturing the object means a settings change made while a rename is in flight cannot retroactively alter that rename.

**Those five flags deliberately remain mutable.** `ESLint`'s `typescript-dev-toolkit/readonly-interface-members` requires readonly interface properties regardless of the interface name. Each `PostRenameSteps` property carries an explained next-line exception because the prompt checkbox reassigns it; immutable interface properties remain readonly.

**Two `addAlias` calls, one checkbox.** `addAliases` gates only its first call on `shouldAddOldTitleAsAlias`. The second carries the *new* title's un-sanitized form under `shouldStoreInvalidTitle` — a different thing from carrying the old title forward — and still runs when the alias checkbox is unticked.

**The backlink snapshot and its edit use the SAME link identity key: the library default, on both calls.** `buildBacklinksSnapshot` keys the capture with one `linkIdentityKeyProvider` and `editBacklinksSnapshot` looks each link up with its own, so a provider passed to only one of them makes every captured link read as uncaptured. The rename then rewrites nothing, because by then the old link no longer resolves and the `extractLinkFile` fallback declines it too. That shipped to `main` once and stayed unnoticed, because the converter unit tests hand `payload` in directly. The case *"should key the snapshot the way editBacklinksSnapshot will look each captured link up"* performs the real lookup instead. Keep it.

**The rename intent hooks three UI entry points, never the rename API.** In Obsidian's `app.js` every user rename funnels into one module-private helper that calls `fileManager.renameFile`, so the named methods above it are what gets patched: `EditableFileView.prototype.saveTitle` (inline title and view header title, where F2 lands), the explorer's inline rename (reached through the loaded explorer views, on layout ready or a later `layout-change`), and `fileManager.promptForFileRename` (the rename modal). Patching `renameFile` instead would catch renames made by code, which must stay "rename only". The inline title of a markdown EMBED (`commitTitle`) is deliberately not hooked. The explorer's hook has two shapes, because Obsidian 1.16 removed `FileExplorerView.prototype.saveRename`: up to 1.15 that method is patched once on the class, and from 1.16 each explorer view saves through its own `rename` controller, whose `opts.onSave(item, title)` is patched per view and resolves to an error message, empty on success. A 1.16 desktop run with only the old patch never opened the dialog at all, so keep both while `minAppVersion` is below 1.16. Each hook takes the rename over before opening the dialog - `fileBeingRenamed = null` for a view, `exitRename()` or `rename.cancel()` for the explorer - because the dialog steals focus, the blur re-enters the same save, and without that the rename would be asked twice.

**A just-created default-named note is recognized by the call that made it, not by its name.** The hooks also patch `fileManager.createNewFile` and mark the note it returns when no file name was passed: that is exactly the path where `app.js` names the note after the localized `labelUntitledFile()` plus a `getAvailablePath` suffix, so every language and every `Untitled N` comes for free. A name match would also catch an old `Untitled.md`, and a `ctime` window would also catch a note that sync just wrote, so neither is used. The mark is a `WeakSet`, cleared by the note's first `rename` or its `delete`. The hooks skip a marked note, so its first rename goes to Obsidian unchanged. A rename that is cancelled leaves the mark in place.

**A wikilink's derived display text is not the author's choice.** `processBacklinks` asks `shouldResetAlias` whether a link's display text is just the old name; if so it becomes the old title when the previous display text is kept, and is dropped otherwise, so the link follows the new name. Before this, an unticked "Keep old title in note links" still produced `[[New|Old]]` for a plain `[[Old]]`, because the metadata cache always fills `displayText`.

**The control strip is `@mnaoumov/obsidian-lib`'s, not ours.** `ModalCommandBuilder` from `@mnaoumov/obsidian-lib/modals/modal-command-builder`, passed to `prompt()` as `commandBuilder`. The default `Instructions` render mode gives real inline checkboxes, which matters on mobile where there is no modifier key to press. Do not hand-roll a modal here.

**The command switches default to no submenu, and the link-target entry never takes one.** The settings tab gets `commandHandlerComponent`, so it has the library's Commands and menus section. `defaultShouldAddCommandsToSubmenu: false` keeps the menus as they were, because each menu holds one entry of this plugin. `InvokeOnLinkCommandHandler` overrides `shouldAddCommandToSubmenu()` to return `false`: its entry sits in the editor menu's shared `selection` section, and the library names the submenu after the section, so a submenu would be titled `selection` and would take in the other items of that section.

**The rename intent dialog previews resolved paths.** Its old and new paths include the folder and extension, with the destination reflecting filename sanitization. Each path uses the library's code-chip helper on its own row. The three action buttons stay in one grid row; their labels wrap within their columns on narrow screens. The layout lives in `src/rename-intent-modal.scss`.

## Testing traps this repo has already hit

- A unit test that renders the command strip must attach its host element to the document. `jsdom` fires `change` on `checkbox.click()` only for a **connected** element, and `change` is what `addCheckbox` binds `onChange` to; detached, the click toggles `checked` and notifies nobody.
- `lib.clickElement` in an integration test resolves once the click is **injected**, not once it is processed. Anything that closes the modal immediately afterwards can outrun it — `waitUntil` the expected DOM state before moving on.
- On mobile, a prompt's controls are not where they end up when the prompt first appears. Obsidian opens `.modal` shifted down by `translateY(341px)` and holds it there for a variable 300-600 ms before sliding it up. The harness's mobile `clickElement` aims at the rect as it reads it, and the tap can take over a second to arrive. A tap aimed during the hold lands on `.modal-bg` and closes the prompt, so the checkbox "never unticks" however long you wait. `obsidian-integration-testing` 17's `clickElement` now waits for this itself - until nothing is animating the target or an ancestor and its box has held still - and refuses a covered centre with a named error, so `rename-checkboxes` waits only for the prompt to exist. If a tap still lands on `.modal-bg`, suspect the harness wait before re-adding one here; the inline style is not a reliable signal, since the shift has been seen with no inline style at all.
- The integration harness loads `dist/build`, so a new command or a changed modal that has not been rebuilt shows up as a phantom failure. Run `npm run build` before `npm run test:integration:*`.
- A wait ceiling inside an `evalInObsidian` closure is a budget the transport will not honour. One closure is one eval, capped at ~30s, and every wait in it spends the SAME budget - so a single `WAIT_TIMEOUT_IN_MILLISECONDS` shared by six waits declares six times its value. Over the cap the eval is killed first and reported as a bare transport timeout naming the harness, so the ceiling that actually blew does not appear in the failure at all. Size such a constant for the SUM of the waits that use it, which is why the two cross-platform suites carry 4_000 and 4_500 rather than a round 20_000. If a wait genuinely needs a long budget - an aged Android emulator is the usual reason - do NOT raise the shared constant: move the waiting into Node with `pollInObsidian`, where the cap does not apply. `rename-link-target` does exactly that for its rename-landing wait, the one step there that does real work, after it overran 4.5 s on a loaded emulator, and `rename-intent` does the same for its backlink-rewrite wait. `rename-intent` also polls its backlink-resolve and dialog-open waits from Node, after the dialog wait overran 4 s on a desktop loaded by parallel bulk runs. It keeps the rename dialog's pending promise in a `ContextId` from the call that starts the rename to the call that picks the intent.
- A case that shares note names with the cases after it must clean up in a `finally`, never only on its success path. The `rename-intent` cases all rename to `intent-beta`, so one failed case used to leave its `<folder>/intent-beta.md` behind; `intent-beta` was then no longer unique, every later case got a path-qualified link, and one Android flake read as four failures. `runIntentRename` now trashes the notes, detaches their leaves and closes a left-open dialog in a `finally`.

## Testing notes

### Why the mobile prompt frame does NOT raise the soft keyboard

Mobile frame 2 is the rename prompt, and it ends on a focused text field - so it looks like a candidate for the device-capture-with-a-keyboard treatment (`withSoftKeyboardEnabled` + `raiseSoftKeyboard` + `captureDeviceScreenshot`) that the command-palette frames in sibling plugins now use. It is not one, and the frame deliberately keeps `captureObsidianScreenshot`. Written down because the frame alone does not show it, and the next reader would reasonably try again.

The prompt is `@mnaoumov/obsidian-lib`'s `prompt` - a **centred modal**, not the bottom-anchored suggester that treatment was built for. It was never driven on this repo's frame; it was measured on the same component in two sibling plugins, which gave two different answers, neither of them a better frame:

- On one sibling's alias prompt the field does not move at all under real `adb` taps: `top` `352.4453125` before and after. So either the keyboard never arrives, or it arrives without Obsidian lifting the modal - and in that second case it covers the OK and Cancel buttons, which this frame shows in full today, along with the checkbox strip that is the whole subject of shot 2.
- On the other sibling's rename prompt the keyboard DID arrive, and brought Android's own text-selection toolbar up with it, floating across the dialog title.

So the behavior is not even consistent between two instances of one control, and what this frame stands to gain for it is a status-bar clock: `captureDeviceScreenshot` reads the framebuffer, so unlike a page capture it is not byte-reproducible and a re-capture of an unchanged frame always diffs.

**A re-attempt now fails loudly rather than silently, which is worth knowing before spending a device run on it.** `raiseSoftKeyboard` used to judge the keyboard by the field's absolute offset from the viewport bottom - a test a centred modal already passes with no keyboard at all - so it broke out of its tap loop before dispatching a single touch and reported success, and the only way to notice was to look at the frame. It now judges a **delta** against a baseline read before the first touch, and a field that never lifts throws, after writing the device framebuffer and the device's own input-method state to the diagnostics directory. That makes the no-lift shape diagnosable; it does not make the keyboard come up.

## Commands

`npm run lint` / `lint:fix`, `format:check`, `test` (unit), `test:coverage` (100% gate on all four counters), `lint:md`, `spellcheck`, `build`, then the integration projects: `test:integration:no-app`, `test:integration:desktop`, `test:integration:android`, and `npx vitest run --project=integration-tests:demo-vault`. `npm run capture:screenshots` and `npm run capture:films` (the README hero, `src/captures/`, encoded into `images/films/`) are explicit and deliberately excluded from every integration project. `npm run docs:build` builds the documentation site.

`npm run gate` runs every one of those except the integration projects, in that order. It is the release preflight itself rather than a copy of it, so it reaches `format:check`, `spellcheck`, `find-overexposed` and `test:coverage` - the four no other routine command does.
