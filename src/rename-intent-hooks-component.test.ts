import type {
  App as AppOriginal,
  TAbstractFile,
  TFile,
  WorkspaceLeaf
} from 'obsidian';

import { sleep } from '@mnaoumov/typescript-lib/async';
import { noopAsync } from '@mnaoumov/typescript-lib/function';
import { castTo } from '@mnaoumov/typescript-lib/object-utils';
import { ensureNonNullable } from '@mnaoumov/typescript-lib/type-guards';
import { waitForAllAsyncOperations } from '@mnaoumov/typescript-test-toolkit/async-operation-tracking';
import { strictProxy } from '@mnaoumov/typescript-test-toolkit/strict-proxy';
import { EditableFileView } from 'obsidian';
import { App } from 'obsidian-test-mocks/obsidian';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import type { PluginSettingsComponent } from './plugin-settings-component.ts';
import type { SmartRenameComponent } from './smart-rename-component.ts';

import { PluginSettings } from './plugin-settings.ts';
import { RenameIntentHooksComponent } from './rename-intent-hooks-component.ts';

interface EditableFileViewTitleMembers {
  readonly file: null | TFile;
  readonly fileBeingRenamed: null | TFile;
  readonly saveTitle: (titleEl: HTMLElement) => Promise<boolean>;
}

interface FileTreeItemStub {
  readonly innerEl: HTMLElement;
}

interface Fixture {
  readonly app: AppOriginal;
  readonly component: RenameIntentHooksComponent;
  readonly markdownFile: TFile;
  readonly originalPromptForFileRename: ReturnType<typeof vi.fn>;
  readonly otherFile: TFile;
  readonly promptAndRenameWithIntent: ReturnType<typeof vi.fn>;
  readonly renameWithIntent: ReturnType<typeof vi.fn>;
  readonly settings: PluginSettings;
}

interface RenameItemStub {
  readonly file: TAbstractFile;
}

/**
 * A file explorer view as Obsidian 1.16 shapes it: no `saveRename`, a `rename` controller with an `onSave` option.
 */
class FileExplorerControllerViewStub {
  public readonly fileItems: Record<string, FileTreeItemStub> = {};
  public readonly rename = {
    cancel: vi.fn(),
    // eslint-disable-next-line unicorn/name-replacements -- Obsidian's own property name.
    opts: {
      onSave: async (_item: RenameItemStub, _title: string): Promise<string> => await originalOnSave()
    }
  };
}

class FileExplorerViewStub {
  public fileBeingRenamed: null | TFile = null;

  public exitRename = vi.fn(() => {
    this.fileBeingRenamed = null;
  });

  public readonly fileItems: Record<string, FileTreeItemStub> = {};

  public async saveRename(): Promise<boolean> {
    return await didOriginalSaveRename();
  }
}

const originalOnSave = vi.fn(() => Promise.resolve(''));
const didOriginalSaveRename = vi.fn(() => Promise.resolve(true));
const didOriginalSaveTitle = vi.fn(() => Promise.resolve(true));

let fixture: Fixture;

function createEditableView(file: null | TFile, fileBeingRenamed: null | TFile): EditableFileViewTitleMembers {
  return castTo<EditableFileViewTitleMembers>(Object.assign(Object.create(EditableFileView.prototype), { file, fileBeingRenamed }));
}

async function createFixture(leaves: WorkspaceLeaf[] = []): Promise<Fixture> {
  const appMock = App.createConfigured__({ files: { 'Note.md': '', 'Picture.png': '' } });
  appMock.workspace.onLayoutReady = vi.fn((callback: () => void) => {
    callback();
  });
  const app = appMock.asOriginalType__();
  const originalPromptForFileRename = vi.fn(noopAsync);
  // Not on the mock: the hooks patch it, and a patch needs the member to exist.
  app.fileManager.promptForFileRename = originalPromptForFileRename;
  app.workspace.getLeavesOfType = vi.fn(() => leaves);
  let untitledCount = 0;
  // Not on the mock: stands in for Obsidian's, which names a note with no file name after the localized label.
  app.fileManager.createNewFile = async (_location, filename): Promise<TFile> => {
    if (filename) {
      return await app.vault.create(`${filename}.md`, '');
    }

    const suffix = untitledCount === 0 ? '' : ` ${String(untitledCount)}`;
    untitledCount++;
    return await app.vault.create(`Untitled${suffix}.md`, '');
  };

  const settings = new PluginSettings();
  const promptAndRenameWithIntent = vi.fn(noopAsync);
  const didRenameWithIntent = vi.fn(() => Promise.resolve(true));
  const component = new RenameIntentHooksComponent({
    app,
    pluginSettingsComponent: strictProxy<PluginSettingsComponent>({ settings }),
    smartRenameComponent: strictProxy<SmartRenameComponent>({ promptAndRenameWithIntent, renameWithIntent: didRenameWithIntent })
  });
  component.load();
  // The layout-ready callback is deferred to a timer and then run as tracked async work.
  await sleep({ milliseconds: 0 });
  await waitForAllAsyncOperations();

  return {
    app,
    component,
    markdownFile: ensureNonNullable(app.vault.getFileByPath('Note.md')),
    originalPromptForFileRename,
    otherFile: ensureNonNullable(app.vault.getFileByPath('Picture.png')),
    promptAndRenameWithIntent,
    renameWithIntent: didRenameWithIntent,
    settings
  };
}

function createTitleEl(text: string): HTMLElement {
  return createDiv({ text });
}

beforeEach(() => {
  // Not on the mock: the hooks patch it, and a patch needs the member to exist.
  Object.assign(EditableFileView.prototype, { saveTitle: didOriginalSaveTitle });
});

afterEach(() => {
  fixture.component.unload();
  Reflect.deleteProperty(EditableFileView.prototype, 'saveTitle');
  vi.clearAllMocks();
});

describe('RenameIntentHooksComponent', () => {
  describe('promptForFileRename', () => {
    it('should ask the rename intent for a markdown note', async () => {
      fixture = await createFixture();

      await fixture.app.fileManager.promptForFileRename(fixture.markdownFile);

      expect(fixture.promptAndRenameWithIntent).toHaveBeenCalledWith(fixture.markdownFile);
      expect(fixture.originalPromptForFileRename).not.toHaveBeenCalled();
    });

    it('should leave a non-markdown file to Obsidian', async () => {
      fixture = await createFixture();

      await fixture.app.fileManager.promptForFileRename(fixture.otherFile);

      expect(fixture.originalPromptForFileRename).toHaveBeenCalledWith(fixture.otherFile);
      expect(fixture.promptAndRenameWithIntent).not.toHaveBeenCalled();
    });

    it('should leave a markdown note to Obsidian when the setting is off', async () => {
      fixture = await createFixture();
      fixture.settings.shouldAskRenameIntent = false;

      await fixture.app.fileManager.promptForFileRename(fixture.markdownFile);

      expect(fixture.originalPromptForFileRename).toHaveBeenCalledWith(fixture.markdownFile);
    });
  });

  describe('a just-created default-named note', () => {
    it.each([
      ['Untitled.md', 0],
      ['Untitled 1.md', 1],
      ['Untitled 2.md', 2]
    ])('should leave the first rename of %s to Obsidian', async (expectedPath, earlierNotes) => {
      fixture = await createFixture();
      for (let index = 0; index < earlierNotes; index++) {
        await fixture.app.fileManager.createNewFile();
      }

      const file = await fixture.app.fileManager.createNewFile();
      await fixture.app.fileManager.promptForFileRename(file);

      expect(file.path).toBe(expectedPath);
      expect(fixture.originalPromptForFileRename).toHaveBeenCalledWith(file);
      expect(fixture.promptAndRenameWithIntent).not.toHaveBeenCalled();
    });

    it('should leave the inline title rename of a new note to Obsidian', async () => {
      fixture = await createFixture();
      const file = await fixture.app.fileManager.createNewFile();
      const view = createEditableView(file, file);
      const titleEl = createTitleEl('Named');

      await view.saveTitle(titleEl);

      expect(didOriginalSaveTitle).toHaveBeenCalledWith(titleEl);
      expect(fixture.renameWithIntent).not.toHaveBeenCalled();
    });

    it('should ask again once the new note has been renamed', async () => {
      fixture = await createFixture();
      const file = await fixture.app.fileManager.createNewFile();
      await fixture.app.vault.rename(file, 'Named.md');

      await fixture.app.fileManager.promptForFileRename(file);

      expect(fixture.promptAndRenameWithIntent).toHaveBeenCalledWith(file);
    });

    it('should forget a new note once it is deleted', async () => {
      fixture = await createFixture();
      const file = await fixture.app.fileManager.createNewFile();
      await fixture.app.fileManager.trashFile(file);
      const folder = await fixture.app.vault.createFolder('Folder');
      // A folder event reaches the same handler and must be ignored.
      await fixture.app.vault.rename(folder, 'Renamed folder');

      await fixture.app.fileManager.promptForFileRename(file);

      expect(fixture.promptAndRenameWithIntent).toHaveBeenCalledWith(file);
    });

    it('should ask for a note created with an explicit name, even one that looks untitled', async () => {
      fixture = await createFixture();
      const file = await fixture.app.fileManager.createNewFile(undefined, 'Untitled 5');

      await fixture.app.fileManager.promptForFileRename(file);

      expect(fixture.promptAndRenameWithIntent).toHaveBeenCalledWith(file);
    });

    it('should ask for an existing note named Untitled that this session did not create', async () => {
      fixture = await createFixture();
      const file = await fixture.app.vault.create('Untitled.md', '');

      await fixture.app.fileManager.promptForFileRename(file);

      expect(fixture.promptAndRenameWithIntent).toHaveBeenCalledWith(file);
    });
  });

  describe('saveTitle', () => {
    it('should rename with intent when the title of the note being renamed changed', async () => {
      fixture = await createFixture();
      const view = createEditableView(fixture.markdownFile, fixture.markdownFile);

      const isResult = await view.saveTitle(createTitleEl(' NewTitle '));

      expect(isResult).toBe(true);
      expect(fixture.renameWithIntent).toHaveBeenCalledWith({ file: fixture.markdownFile, typedTitle: 'NewTitle' });
      expect(view.fileBeingRenamed).toBeNull();
      expect(didOriginalSaveTitle).not.toHaveBeenCalled();
    });

    it('should restore the title when the rename does not happen', async () => {
      fixture = await createFixture();
      fixture.renameWithIntent.mockResolvedValue(false);
      const view = createEditableView(fixture.markdownFile, fixture.markdownFile);
      const titleEl = createTitleEl('NewTitle');

      const isResult = await view.saveTitle(titleEl);

      expect(isResult).toBe(true);
      expect(titleEl.getText()).toBe('Note');
    });

    it.each([
      ['no rename is in progress', false, 'NewTitle'],
      ['the title is unchanged', true, 'Note'],
      ['the title is empty', true, '']
    ])('should leave it to Obsidian when %s', async (_description, isRenaming, text) => {
      fixture = await createFixture();
      const view = createEditableView(fixture.markdownFile, isRenaming ? fixture.markdownFile : null);
      const titleEl = createTitleEl(text);

      await view.saveTitle(titleEl);

      expect(didOriginalSaveTitle).toHaveBeenCalledWith(titleEl);
      expect(fixture.renameWithIntent).not.toHaveBeenCalled();
    });

    it('should leave a view with no file to Obsidian', async () => {
      fixture = await createFixture();
      const view = createEditableView(null, null);

      await view.saveTitle(createTitleEl('NewTitle'));

      expect(didOriginalSaveTitle).toHaveBeenCalled();
    });
  });

  describe('file explorer saveRename', () => {
    function createExplorerLeaf(view: FileExplorerViewStub): WorkspaceLeaf {
      return castTo<WorkspaceLeaf>({ view });
    }

    function startRename(view: FileExplorerViewStub, file: TFile, text: string): void {
      view.fileBeingRenamed = file;
      view.fileItems[file.path] = { innerEl: createDiv({ text }) };
    }

    it('should rename with intent when the explorer renames a markdown note', async () => {
      const view = new FileExplorerViewStub();
      fixture = await createFixture([castTo<WorkspaceLeaf>({ view: {} }), createExplorerLeaf(view)]);
      startRename(view, fixture.markdownFile, 'NewTitle');

      const isResult = await view.saveRename();

      expect(isResult).toBe(true);
      expect(view.exitRename).toHaveBeenCalled();
      expect(fixture.renameWithIntent).toHaveBeenCalledWith({ file: fixture.markdownFile, typedTitle: 'NewTitle' });
      expect(didOriginalSaveRename).not.toHaveBeenCalled();
    });

    it('should patch the explorer once, when it appears after layout ready', async () => {
      const leaves: WorkspaceLeaf[] = [];
      fixture = await createFixture(leaves);
      const view = new FileExplorerViewStub();
      leaves.push(createExplorerLeaf(view));

      fixture.app.workspace.trigger('layout-change');
      fixture.app.workspace.trigger('layout-change');
      startRename(view, fixture.markdownFile, 'NewTitle');
      await view.saveRename();

      expect(fixture.renameWithIntent).toHaveBeenCalledOnce();
    });

    it.each([
      ['nothing is being renamed', null, 'NewTitle'],
      ['the name is unchanged', 'Note.md', 'Note'],
      ['the file is not markdown', 'Picture.png', 'Other']
    ])('should leave it to Obsidian when %s', async (_description, path, text) => {
      const view = new FileExplorerViewStub();
      fixture = await createFixture([createExplorerLeaf(view)]);
      const file = path === null ? null : ensureNonNullable(fixture.app.vault.getFileByPath(path));
      if (file) {
        startRename(view, file, text);
      }

      await view.saveRename();

      expect(didOriginalSaveRename).toHaveBeenCalled();
      expect(fixture.renameWithIntent).not.toHaveBeenCalled();
    });

    it('should patch the explorer once, when the leaves list it twice', async () => {
      const view = new FileExplorerViewStub();
      fixture = await createFixture([createExplorerLeaf(view), createExplorerLeaf(new FileExplorerViewStub())]);
      startRename(view, fixture.markdownFile, 'NewTitle');

      await view.saveRename();

      expect(fixture.renameWithIntent).toHaveBeenCalledOnce();
    });

    it('should leave it to Obsidian when the tree item is missing', async () => {
      const view = new FileExplorerViewStub();
      fixture = await createFixture([createExplorerLeaf(view)]);
      view.fileBeingRenamed = fixture.markdownFile;

      await view.saveRename();

      expect(didOriginalSaveRename).toHaveBeenCalled();
    });
  });

  describe('file explorer rename controller (Obsidian 1.16)', () => {
    function createControllerLeaf(view: FileExplorerControllerViewStub): WorkspaceLeaf {
      return castTo<WorkspaceLeaf>({ view });
    }

    function save(view: FileExplorerControllerViewStub, file: TFile, title: string): Promise<string> {
      return view.rename.opts.onSave({ file }, title);
    }

    it('should rename with intent when the explorer renames a markdown note', async () => {
      const view = new FileExplorerControllerViewStub();
      fixture = await createFixture([createControllerLeaf(view)]);

      const error = await save(view, fixture.markdownFile, 'NewTitle');

      expect(error).toBe('');
      expect(view.rename.cancel).toHaveBeenCalled();
      expect(fixture.renameWithIntent).toHaveBeenCalledWith({ file: fixture.markdownFile, typedTitle: 'NewTitle' });
      expect(originalOnSave).not.toHaveBeenCalled();
    });

    it('should patch each view once, including one that appears later', async () => {
      const firstView = new FileExplorerControllerViewStub();
      const leaves = [createControllerLeaf(firstView)];
      fixture = await createFixture(leaves);
      const secondView = new FileExplorerControllerViewStub();
      leaves.push(createControllerLeaf(secondView));

      fixture.app.workspace.trigger('layout-change');
      fixture.app.workspace.trigger('layout-change');
      await save(firstView, fixture.markdownFile, 'NewTitle');
      await save(secondView, fixture.markdownFile, 'OtherTitle');

      expect(fixture.renameWithIntent).toHaveBeenCalledTimes(2);
    });

    it.each([
      ['the name is unchanged', 'Note.md', 'Note'],
      ['the name is empty', 'Note.md', ''],
      ['the file is not markdown', 'Picture.png', 'Other']
    ])('should leave it to Obsidian when %s', async (_description, path, text) => {
      const view = new FileExplorerControllerViewStub();
      fixture = await createFixture([createControllerLeaf(view)]);

      await save(view, ensureNonNullable(fixture.app.vault.getFileByPath(path)), text);

      expect(originalOnSave).toHaveBeenCalled();
      expect(fixture.renameWithIntent).not.toHaveBeenCalled();
    });

    it('should leave a folder to Obsidian', async () => {
      const view = new FileExplorerControllerViewStub();
      fixture = await createFixture([createControllerLeaf(view)]);
      const folder = await fixture.app.vault.createFolder('Folder');

      await view.rename.opts.onSave({ file: folder }, 'Other');

      expect(originalOnSave).toHaveBeenCalled();
    });

    it('should skip a view with no rename controller', async () => {
      const view = new FileExplorerControllerViewStub();
      fixture = await createFixture([castTo<WorkspaceLeaf>({ view: { fileItems: {} } }), createControllerLeaf(view)]);

      await save(view, fixture.markdownFile, 'NewTitle');

      expect(fixture.renameWithIntent).toHaveBeenCalledOnce();
    });
  });
});
