/**
 * @file
 *
 * Records the README's hero film: a note that links to another one four ways, the `Smart rename link target`
 * command run from the first link, the new title typed into the prompt, every link rewritten, and the note in
 * Reading view where every link still reads the old title.
 *
 * It stages the same notes as the store screenshots (the demo vault's `Materials/` and a note that links the
 * subject every way a note can be linked), and writes PNG frames and a manifest into `demo-films/rename/`
 * through `startFilm()`. `npm run capture:films` then encodes them into `images/films/` with `encode-demo-films`.
 * The frames are ignored by git; the GIF, the MP4 and the poster are committed.
 *
 * **The film ends on the frame it began with**, so the GIF does not jump when it repeats: the last step renames
 * the note back, puts both notes' text back, and opens the linking note again in a fresh tab with every other tab
 * closed, since a tab that has shown another view keeps it in its history. `encode-demo-films --loop=fail`
 * refuses the film otherwise. Every source-mode frame is shot with the editor unfocused, so no caret blinks
 * between the first shot and the last.
 *
 * Excluded from `npm run test:integration` by its file name, and routed by folder to the `capture-films:desktop`
 * project in `scripts/vitest-config.ts`.
 */

import type { WorkspaceSidedock } from 'obsidian';

import { startFilm } from '@mnaoumov/obsidian-dev-toolkit/demo-films/film-recorder';
import { join } from 'node:path';
import process from 'node:process';
import {
  applyObsidianTheme,
  buildDemoVaultPopulate,
  captureObsidianScreenshot,
  evalInObsidian,
  pollInObsidian,
  readPngDimensions
} from 'obsidian-integration-testing';
import { getTemporaryVault } from 'obsidian-integration-testing/vitest-global-setup-plugin';
import {
  beforeAll,
  describe,
  expect,
  it
} from 'vitest';

/**
 * The README film shape: 1200x720 CSS pixels, shown at width 600.
 */
const WIDTH_IN_PIXELS = 1200;
const HEIGHT_IN_PIXELS = 720;

const FILMS_DIRECTORY = join(process.cwd(), 'demo-films');
const FILM_NAME = 'rename';

const DEMO_VAULT_PATH = join(process.cwd(), 'demo-vault');

const OLD_TITLE = 'Rename me';
const NEW_TITLE = 'Renamed note';

/**
 * The note the film renames, as it ships in the demo vault.
 */
const SUBJECT_NOTE_PATH = `Materials/01 Smart rename/${OLD_TITLE}.md`;
const RENAMED_NOTE_PATH = `Materials/01 Smart rename/${NEW_TITLE}.md`;

/**
 * The staged note that links to the subject every way a note can be linked.
 */
const REFERENCE_NOTE_PATH = 'Materials/01 Smart rename/Every link form.md';

/**
 * Where the caret goes to run the command: inside the first link, `1. Wikilink [[Rename me]]`.
 */
const FIRST_LINK_LINE = 2;
const FIRST_LINK_CHARACTER = '1. Wikilink [[Re'.length;

/**
 * A render settle: a poll can say the state behind a frame has arrived, never that its pixels have.
 */
const SETTLE_DELAY_IN_MILLISECONDS = 1200;

/**
 * `captureObsidianScreenshot` overrides the device metrics and clears them again, and the layout pass that lands
 * afterwards can close a modal. The prompt the previous frame photographed is only touched once that is over.
 */
const CAPTURE_LAYOUT_DELAY_IN_MILLISECONDS = 2000;

const WAIT_TIMEOUT_IN_MILLISECONDS = 15_000;

interface NoteTexts {
  readonly reference: string;
  readonly subject: string;
}

beforeAll(async () => {
  const vault = getTemporaryVault();

  const demoVaultFiles = buildDemoVaultPopulate({ demoVaultPath: DEMO_VAULT_PATH });
  const fixtures = Object.fromEntries(
    Object.entries(demoVaultFiles).filter(([path]) => path.startsWith('Materials/'))
  );

  vault.populate({ ...fixtures, [REFERENCE_NOTE_PATH]: buildReferenceNote() });
  await vault.syncToDevice();

  await applyObsidianTheme({ theme: 'dark', vaultPath: vaultPath() });

  await pollInObsidian({
    input: { referenceNotePath: REFERENCE_NOTE_PATH },
    poll({ app, referenceNotePath }): boolean {
      return Boolean(app.vault.getFileByPath(referenceNotePath));
    },
    async start({ app, lib: { useVaultConfig } }): Promise<void> {
      // Nothing but the note matters in the film: the file explorer and an empty right dock would take a third of it.
      app.workspace.leftSplit.collapse();
      (app.workspace.rightSplit as WorkspaceSidedock).setSize(0);
      app.workspace.rightSplit.collapse();

      // Each note opens with its own `# H1`, so the inline title doubles it. Set through the harness rather than
      // `vault.setConfig`, so a late `vault.reloadConfig` cannot undo it before the film.
      await useVaultConfig({ values: { showInlineTitle: false } });
      app.updateInlineTitleDisplay();

      /*
       * The status bar's word count is not recounted when the film puts the note's text back behind the editor, so
       * the last frame would show the rewritten note's count, and the loop would not close. It says nothing the film
       * is about, so it is hidden.
       */
      const styleEl = document.head.createEl('style');
      styleEl.textContent = '.status-bar { display: none; }';
    },
    timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS,
    timeoutMessage: 'the staged reference note never appeared in the vault',
    until: (isPresent: boolean): boolean => isPresent,
    vaultPath: vaultPath()
  });
});

describe('desktop demo film', () => {
  it('rename - rename a linked note, and every link keeps reading the old title', async () => {
    const originalTexts = await readNoteTexts();
    await openReferenceNoteInFreshTab();

    const film = await startFilm({ filmsFolder: FILMS_DIRECTORY, name: FILM_NAME, theme: 'dark' });

    const firstCaption = `Four ways to link one note, all reading ${OLD_TITLE}`;
    await film.shot(await shoot(), { caption: firstCaption, hold: 2 });

    await openPromptFromFirstLink();
    await film.shot(await shoot(), { caption: 'Smart rename link target, from the first link', hold: 1.5 });

    await typeNewTitle(NEW_TITLE);
    await film.shot(await shoot(), { caption: 'Type the new title', hold: 1.5 });

    await confirmPrompt();
    await film.shot(await shoot(), { caption: `Every link now points at ${NEW_TITLE}`, hold: 2.5 });

    await showReferenceNote('preview');
    await film.shot(await shoot(), { caption: `...and every one still reads ${OLD_TITLE}`, hold: 2.5 });

    await restoreNotes(originalTexts);
    await openReferenceNoteInFreshTab();
    await film.shot(await shoot(), { caption: firstCaption, hold: 0.5 });

    const manifest = await film.finish();
    expect(manifest.frames).toHaveLength(6);
  });
});

async function blurAndSettle(): Promise<void> {
  await evalInObsidian({
    async callback({ settleDelayInMilliseconds }): Promise<void> {
      const activeEl = document.activeElement;
      if (activeEl instanceof HTMLElement) {
        activeEl.blur();
      }
      await sleep(settleDelayInMilliseconds);
    },
    input: { settleDelayInMilliseconds: SETTLE_DELAY_IN_MILLISECONDS },
    vaultPath: vaultPath()
  });
}

/**
 * Builds the staged note that links the subject every way a note can be linked.
 *
 * Forms 1 and 2 are what the plugin exists for: each displays the old title today, and each still does afterwards.
 * Form 3 already had display text the author chose, so it is left alone.
 *
 * @returns The note's Markdown.
 */
function buildReferenceNote(): string {
  return '# Every link form\n\n'
    + `1. Wikilink [[${OLD_TITLE}]]\n`
    + `2. Wikilink repeating the title [[${OLD_TITLE}|${OLD_TITLE}]]\n`
    + `3. Wikilink with your own display text [[${OLD_TITLE}|the note in question]]\n`
    + `4. Markdown link [${OLD_TITLE}](<${OLD_TITLE}.md>)\n`;
}

/**
 * Confirms the open prompt, and waits until the note is renamed and every link in the reference note resolves to it.
 */
async function confirmPrompt(): Promise<void> {
  await pollInObsidian({
    input: { referenceNotePath: REFERENCE_NOTE_PATH, renamedNotePath: RENAMED_NOTE_PATH },
    poll({ app, referenceNotePath, renamedNotePath }): boolean {
      if (!app.vault.getFileByPath(renamedNotePath)) {
        return false;
      }
      const links = app.metadataCache.getCache(referenceNotePath)?.links ?? [];
      return links.length > 0
        && links.every((link) => app.metadataCache.getFirstLinkpathDest(link.link, referenceNotePath)?.path === renamedNotePath);
    },
    start(): void {
      const confirmButton = document.querySelector('.modal button.mod-cta');
      if (!(confirmButton instanceof HTMLElement)) {
        throw new TypeError('The rename prompt has no confirm button.');
      }
      confirmButton.click();
    },
    timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS,
    timeoutMessage: 'the rename never rewrote every link in the reference note',
    until: (isDone: boolean): boolean => isDone,
    vaultPath: vaultPath()
  });
  await showReferenceNote('source');
}

/**
 * Puts the caret inside the first link of the reference note and runs `Smart rename link target`, without waiting
 * for the rename: the prompt blocks until it is answered.
 */
async function openPromptFromFirstLink(): Promise<void> {
  await pollInObsidian({
    input: { character: FIRST_LINK_CHARACTER, line: FIRST_LINK_LINE },
    poll(): string {
      const input = document.querySelector('.modal input');
      return input instanceof HTMLInputElement ? input.value : '';
    },
    start({ app, character, line }): void {
      const editor = app.workspace.activeEditor?.editor;
      if (!editor) {
        throw new Error('The reference note has no active editor.');
      }
      editor.focus();
      editor.setCursor({ ch: character, line });
      // Deliberately not awaited: the command resolves only once its prompt is answered.
      app.commands.executeCommandById('smart-rename:invoke-on-link');
    },
    timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS,
    timeoutMessage: 'the rename prompt never appeared',
    until: (value: string): boolean => value.length > 0,
    vaultPath: vaultPath()
  });
  await settle();
}

/**
 * Opens the reference note in Source mode in a fresh tab, closes every other tab, and leaves the editor unfocused.
 */
async function openReferenceNoteInFreshTab(): Promise<void> {
  await pollInObsidian({
    input: { referenceNotePath: REFERENCE_NOTE_PATH },
    poll({ app }): string {
      const view = app.workspace.getMostRecentLeaf()?.view;
      const isSource = view?.getViewType() === 'markdown' && view.getState()['source'] === true;
      return isSource ? app.workspace.getActiveFile()?.path ?? '' : '';
    },
    async start({ app, referenceNotePath }): Promise<void> {
      for (const noticeEl of document.querySelectorAll('.notice')) {
        noticeEl.detach();
      }

      const freshLeaf = app.workspace.getLeaf('tab');
      const staleLeaves: typeof freshLeaf[] = [];
      app.workspace.iterateRootLeaves((leaf) => {
        if (leaf !== freshLeaf) {
          staleLeaves.push(leaf);
        }
      });
      for (const staleLeaf of staleLeaves) {
        staleLeaf.detach();
      }

      await freshLeaf.setViewState({
        active: true,
        state: { file: referenceNotePath, mode: 'source', source: true },
        type: 'markdown'
      });
    },
    timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS,
    timeoutMessage: 'the reference note never opened in Source mode',
    until: (path: string): boolean => path === REFERENCE_NOTE_PATH,
    vaultPath: vaultPath()
  });
  await blurAndSettle();
}

/**
 * Reads the text of the subject and the reference note, so the film can put both back.
 *
 * @returns Both notes' text.
 */
async function readNoteTexts(): Promise<NoteTexts> {
  return await evalInObsidian({
    async callback({ app, referenceNotePath, subjectNotePath }): Promise<NoteTexts> {
      const referenceFile = app.vault.getFileByPath(referenceNotePath);
      const subjectFile = app.vault.getFileByPath(subjectNotePath);
      if (!referenceFile || !subjectFile) {
        throw new Error('The film notes are missing from the vault.');
      }
      return {
        reference: await app.vault.read(referenceFile),
        subject: await app.vault.read(subjectFile)
      };
    },
    input: { referenceNotePath: REFERENCE_NOTE_PATH, subjectNotePath: SUBJECT_NOTE_PATH },
    vaultPath: vaultPath()
  });
}

/**
 * Renames the note back and puts both notes' text back, so the last frame shows the first state again.
 *
 * @param originalTexts - Both notes' text before the rename.
 */
async function restoreNotes(originalTexts: NoteTexts): Promise<void> {
  await pollInObsidian({
    input: {
      originalTexts,
      referenceNotePath: REFERENCE_NOTE_PATH,
      renamedNotePath: RENAMED_NOTE_PATH,
      subjectNotePath: SUBJECT_NOTE_PATH
    },
    poll({ app, referenceNotePath, subjectNotePath }): boolean {
      const links = app.metadataCache.getCache(referenceNotePath)?.links ?? [];
      return links.length > 0
        && links.every((link) => app.metadataCache.getFirstLinkpathDest(link.link, referenceNotePath)?.path === subjectNotePath);
    },
    async start({ app, originalTexts: texts, referenceNotePath, renamedNotePath, subjectNotePath }): Promise<void> {
      const renamedFile = app.vault.getFileByPath(renamedNotePath);
      if (!renamedFile) {
        throw new Error(`The renamed note is missing: ${renamedNotePath}`);
      }
      // `vault.rename`, not `fileManager.renameFile`: the links are put back by the text below, not rewritten again.
      await app.vault.rename(renamedFile, subjectNotePath);
      await app.vault.modify(renamedFile, texts.subject);

      const referenceFile = app.vault.getFileByPath(referenceNotePath);
      if (!referenceFile) {
        throw new Error(`The reference note is missing: ${referenceNotePath}`);
      }
      await app.vault.modify(referenceFile, texts.reference);
    },
    timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS,
    timeoutMessage: 'the reference note never linked the old title again',
    until: (isRestored: boolean): boolean => isRestored,
    vaultPath: vaultPath()
  });
}

async function settle(): Promise<void> {
  await evalInObsidian({
    async callback({ settleDelayInMilliseconds }): Promise<void> {
      await sleep(settleDelayInMilliseconds);
    },
    input: { settleDelayInMilliseconds: SETTLE_DELAY_IN_MILLISECONDS },
    vaultPath: vaultPath()
  });
}

async function settleAfterCapture(): Promise<void> {
  await evalInObsidian({
    async callback({ layoutDelayInMilliseconds }): Promise<void> {
      await sleep(layoutDelayInMilliseconds);
      if (!document.querySelector('.modal input')) {
        throw new Error('The rename prompt closed after the previous frame was captured.');
      }
    },
    input: { layoutDelayInMilliseconds: CAPTURE_LAYOUT_DELAY_IN_MILLISECONDS },
    vaultPath: vaultPath()
  });
}

async function shoot(): Promise<Uint8Array> {
  const bytes = await captureObsidianScreenshot({
    heightInPixels: HEIGHT_IN_PIXELS,
    vaultPath: vaultPath(),
    widthInPixels: WIDTH_IN_PIXELS
  });

  expect(readPngDimensions(bytes)).toStrictEqual({
    heightInPixels: HEIGHT_IN_PIXELS,
    widthInPixels: WIDTH_IN_PIXELS
  });

  return bytes;
}

/**
 * Shows the reference note in the current tab, in the given mode, with the editor unfocused.
 *
 * @param mode - `source` to show the Markdown, `preview` to show it rendered.
 */
async function showReferenceNote(mode: 'preview' | 'source'): Promise<void> {
  await pollInObsidian({
    input: { mode, referenceNotePath: REFERENCE_NOTE_PATH },
    poll({ app }): string {
      const view = app.workspace.getMostRecentLeaf()?.view;
      return view?.getViewType() === 'markdown' ? String(view.getState()['mode']) : '';
    },
    async start({ app, mode: viewMode, referenceNotePath }): Promise<void> {
      const leaf = app.workspace.getMostRecentLeaf();
      if (!leaf) {
        throw new Error('There is no tab to show the reference note in.');
      }
      // `source: true` forces raw Markdown rather than Live Preview, which is what makes the link syntax visible.
      await leaf.setViewState({
        active: true,
        state: { file: referenceNotePath, mode: viewMode, source: viewMode === 'source' },
        type: 'markdown'
      });
    },
    timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS,
    timeoutMessage: `the reference note never showed in ${mode} mode`,
    until: (shownMode: string): boolean => shownMode === mode,
    vaultPath: vaultPath()
  });
  await blurAndSettle();
}

/**
 * Types the new title into the open prompt, replacing the old one.
 *
 * @param newTitle - The title to rename to.
 */
async function typeNewTitle(newTitle: string): Promise<void> {
  await settleAfterCapture();
  await pollInObsidian({
    input: { newTitle },
    poll(): string {
      const input = document.querySelector('.modal input');
      return input instanceof HTMLInputElement ? input.value : '';
    },
    start({ newTitle: title }): void {
      const input = document.querySelector('.modal input');
      if (!(input instanceof HTMLInputElement)) {
        throw new TypeError('The rename prompt has no text input.');
      }
      input.value = title;
      // The modal tracks the value through its own `input` handler, so setting `value` alone would submit the old title.
      input.dispatchEvent(new Event('input'));
      input.setSelectionRange(title.length, title.length);
    },
    timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS,
    timeoutMessage: 'the new title never reached the prompt',
    until: (value: string): boolean => value === newTitle,
    vaultPath: vaultPath()
  });
  await settle();
}

function vaultPath(): string {
  return getTemporaryVault().path;
}
