import type {
  FileExplorerView,
  FileTreeItem,
  FolderTreeItem,
  InlineRename
} from '@obsidian-typings/obsidian-public-latest';
import type {
  App,
  TAbstractFile
} from 'obsidian';

import { CallbackLayoutReadyComponent } from '@mnaoumov/obsidian-lib/components/layout-ready-component';
import { MonkeyAroundComponent } from '@mnaoumov/obsidian-lib/components/monkey-around-component';
import { isMarkdownFile } from '@mnaoumov/obsidian-lib/file-system';
import { castTo } from '@mnaoumov/typescript-lib/object-utils';
import { ViewType } from '@obsidian-typings/obsidian-public-latest/implementations';
import {
  EditableFileView,
  TFile
} from 'obsidian';

import type { PluginSettingsComponent } from './plugin-settings-component.ts';
import type { SmartRenameComponent } from './smart-rename-component.ts';

type FileExplorerItem = FileTreeItem | FolderTreeItem;

type FileExplorerRenameController = InlineRename<FileExplorerItem>;

/**
 * A file explorer view up to Obsidian 1.15, which saved its inline rename through a method of its class. The typings
 * describe the view of the latest Obsidian, where the `rename` controller replaced these methods.
 */
interface LegacyFileExplorerView extends FileExplorerView {
  readonly exitRename: () => void;
  readonly saveRename: () => Promise<boolean>;
}

interface RenameIntentHooksComponentConstructorParams {
  readonly app: App;
  readonly pluginSettingsComponent: PluginSettingsComponent;
  readonly smartRenameComponent: SmartRenameComponent;
}

interface RenameIntentHooksComponentSaveFileExplorerRenameParams {
  readonly controller: FileExplorerRenameController;
  readonly fallback: () => Promise<null | string>;
  readonly file: TAbstractFile;
  readonly typedTitle: string;
}

interface RenameIntentHooksComponentSaveRenameParams {
  readonly fallback: () => Promise<boolean>;
  readonly view: LegacyFileExplorerView;
}

interface RenameIntentHooksComponentSaveTitleParams {
  readonly fallback: () => Promise<boolean>;
  readonly titleEl: HTMLElement;
  readonly view: EditableFileView;
}

/**
 * Makes Obsidian's own rename surfaces ask the rename intent before a note is renamed.
 *
 * Hooks the three named entry points every user rename passes through, never the rename API itself, so a rename
 * made by code, by sync or by another plugin is left alone and behaves as rename only:
 *
 * - `EditableFileView.saveTitle` - the inline title and the view header title, which is where F2 lands when either
 *   is shown;
 * - the file explorer's inline rename: `FileExplorerView.saveRename` up to Obsidian 1.15, and the `onSave` option of
 *   each explorer view's `rename` controller from 1.16;
 * - `FileManager.promptForFileRename` - the rename modal, opened by F2 when no title is shown and by the pane, tab
 *   and link menus.
 *
 * Only markdown notes are intercepted, since the intent is about `title:` and the first H1.
 *
 * A note Obsidian has just created under its default name (`Untitled`, `Untitled 1`, ... in the interface language)
 * is not intercepted on its first rename either: that rename names a new note, and its placeholder title is worth
 * keeping nowhere. Such a note is recognized by the call that made it, `FileManager.createNewFile` with no file
 * name, so a note that merely bears that name - created in an earlier session, by sync, or by code with an explicit
 * name - is still asked about. The mark lasts until the note's first rename or its deletion, and lives in memory
 * only.
 */
export class RenameIntentHooksComponent extends MonkeyAroundComponent {
  private readonly app: App;
  private readonly defaultNamedNewFiles = new WeakSet<TFile>();
  private isFileExplorerPatched = false;
  private readonly patchedFileExplorerViews = new WeakSet<FileExplorerView>();
  private readonly pluginSettingsComponent: PluginSettingsComponent;
  private readonly smartRenameComponent: SmartRenameComponent;

  public constructor(params: RenameIntentHooksComponentConstructorParams) {
    super();
    this.app = params.app;
    this.pluginSettingsComponent = params.pluginSettingsComponent;
    this.smartRenameComponent = params.smartRenameComponent;
  }

  public override onload(): void {
    super.onload();

    this.registerMethodPatch({
      $object: this.app.fileManager,
      methodName: 'promptForFileRename',
      patchHandler: async ({ fallback, originalArguments: [file] }) => {
        if (!this.shouldIntercept(file)) {
          await fallback();
          return;
        }

        await this.smartRenameComponent.promptAndRenameWithIntent(file);
      }
    });

    this.registerMethodPatch({
      $object: this.app.fileManager,
      methodName: 'createNewFile',
      patchHandler: async ({ fallback, originalArguments: [, filename] }) => {
        const file = await fallback();
        if (!filename) {
          this.defaultNamedNewFiles.add(file);
        }

        return file;
      }
    });

    this.registerEvent(this.app.vault.on('rename', this.forgetNewFile.bind(this)));
    this.registerEvent(this.app.vault.on('delete', this.forgetNewFile.bind(this)));

    this.registerMethodPatch({
      $object: EditableFileView.prototype,
      methodName: 'saveTitle',
      patchHandler: ({ fallback, originalArguments: [titleEl], originalThis }) => this.saveTitle({ fallback, titleEl, view: originalThis })
    });

    // The explorer view is created on demand, so its class is reached through the first loaded instance.
    this.addChild(new CallbackLayoutReadyComponent(this.app, this.patchFileExplorer.bind(this)));
    this.registerEvent(this.app.workspace.on('layout-change', this.patchFileExplorer.bind(this)));
  }

  private forgetNewFile(file: TAbstractFile): void {
    if (file instanceof TFile) {
      this.defaultNamedNewFiles.delete(file);
    }
  }

  private patchFileExplorer(): void {
    for (const leaf of this.app.workspace.getLeavesOfType(ViewType.FileExplorer)) {
      if (!('fileItems' in leaf.view)) {
        continue;
      }

      const view = leaf.view;
      const prototype = castTo<Partial<LegacyFileExplorerView>>(Object.getPrototypeOf(view));
      if (typeof prototype.saveRename === 'function') {
        // Obsidian 1.15: one method on the class, so the first loaded view patches every explorer.
        if (!this.isFileExplorerPatched) {
          this.registerMethodPatch({
            $object: castTo<LegacyFileExplorerView>(prototype),
            methodName: 'saveRename',
            patchHandler: ({ fallback, originalThis }) => this.saveRename({ fallback, view: originalThis })
          });
          this.isFileExplorerPatched = true;
        }

        return;
      }

      this.patchFileExplorerRenameController(view);
    }
  }

  /**
   * Obsidian 1.16 and later: each explorer view saves its inline rename through its own controller, so every view
   * is patched on its own, once.
   */
  private patchFileExplorerRenameController(view: FileExplorerView): void {
    if (this.patchedFileExplorerViews.has(view)) {
      return;
    }

    const controller = (view as Partial<FileExplorerView>).rename;
    if (typeof controller?.opts.onSave !== 'function') {
      return;
    }

    this.patchedFileExplorerViews.add(view);
    this.registerMethodPatch({
      $object: castTo<Required<FileExplorerRenameController['opts']>>(controller.opts),
      methodName: 'onSave',
      patchHandler: ({ fallback, originalArguments: [item, typedTitle] }) => this.saveFileExplorerRename({ controller, fallback, file: item.file, typedTitle })
    });
  }

  private async saveFileExplorerRename(params: RenameIntentHooksComponentSaveFileExplorerRenameParams): Promise<null | string> {
    const { controller, fallback, file, typedTitle } = params;
    if (!(file instanceof TFile) || !this.shouldIntercept(file) || !typedTitle || typedTitle === file.basename) {
      return await fallback();
    }

    // Ends the inline edit first, so the blur the dialog causes finds nothing left to save a second time.
    controller.cancel();
    await this.smartRenameComponent.renameWithIntent({ file, typedTitle });
    return '';
  }

  private async saveRename(params: RenameIntentHooksComponentSaveRenameParams): Promise<boolean> {
    const { fallback, view } = params;
    const file = view.fileBeingRenamed;
    if (!(file instanceof TFile) || !this.shouldIntercept(file)) {
      return await fallback();
    }

    const typedTitle = view.fileItems[file.path]?.innerEl.getText().trim() ?? '';
    if (!typedTitle || typedTitle === file.basename) {
      return await fallback();
    }

    // Ends the inline edit first, so the blur the dialog causes finds nothing left to save a second time.
    view.exitRename();
    await this.smartRenameComponent.renameWithIntent({ file, typedTitle });
    return true;
  }

  private async saveTitle(params: RenameIntentHooksComponentSaveTitleParams): Promise<boolean> {
    const { fallback, titleEl, view } = params;
    const file = view.file;
    if (!file || view.fileBeingRenamed !== file || !this.shouldIntercept(file)) {
      return await fallback();
    }

    const typedTitle = titleEl.getText().trim();
    if (!typedTitle || typedTitle === file.basename) {
      return await fallback();
    }

    // Taken over, so the blur the dialog causes finds no rename in progress and saves nothing a second time.
    view.fileBeingRenamed = null;
    const isRenamed = await this.smartRenameComponent.renameWithIntent({ file, typedTitle });
    if (!isRenamed) {
      titleEl.setText(file.basename);
    }

    return true;
  }

  private shouldIntercept(file: TFile): boolean {
    return this.pluginSettingsComponent.settings.shouldAskRenameIntent && isMarkdownFile(file) && !this.defaultNamedNewFiles.has(file);
  }
}
