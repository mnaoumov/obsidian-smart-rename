/**
 * @file
 *
 * Proves against a real Obsidian that the `Replace the built-in Rename file` setting makes a trusted `F2` press, the
 * default hotkey of `workspace:edit-file-title`, open the `Smart Rename` prompt, while a click on the inline title still
 * edits the title the Obsidian way: the click does not go through the command. Turning the setting off gives `F2`
 * back to the inline title.
 *
 * Desktop only: Android has no `F2` key and no hotkeys to take over.
 */

import { evalInObsidian } from 'obsidian-integration-testing';
import { getTemporaryVault } from 'obsidian-integration-testing/vitest-global-setup-plugin';
import {
  describe,
  expect,
  it
} from 'vitest';

import type { PluginSettingsComponent } from './plugin-settings-component.ts';

interface PluginWithSettingsComponent {
  readonly pluginSettingsComponent: PluginSettingsComponent;
}

interface ReplacementResult {
  readonly didClickFocusInlineTitle: boolean;
  readonly didClickOpenPrompt: boolean;
  readonly didF2FocusInlineTitleWhenOff: boolean;
  readonly didF2OpenPromptWhenOff: boolean;
  readonly didF2OpenPromptWhenOn: boolean;
}

/**
 * Under the transport's ~30s per-closure cap: at most four waits of this budget and three short settles.
 */
const WAIT_TIMEOUT_IN_MILLISECONDS = 4000;

describe('Replace the built-in Rename file', () => {
  it('should open the Smart Rename prompt from F2 while on, and leave the inline title click alone', async () => {
    const result = await evalInObsidian({
      async callback({ app, lib: { clickElement, pressKey, waitUntil }, obsidianModule, pluginId, waitTimeoutInMilliseconds }): Promise<ReplacementResult> {
        const PROMPT_SELECTOR = '.prompt-modal input.text-box';
        const SETTLE_IN_MILLISECONDS = 500;
        const plugin = app.plugins.getPlugin(pluginId) as null | PluginWithSettingsComponent;
        if (!plugin) {
          throw new Error(`Plugin "${pluginId}" is not loaded`);
        }

        async function setReplacement(isOn: boolean): Promise<void> {
          await plugin?.pluginSettingsComponent.editAndSave((settings) => {
            settings.shouldReplaceRenameFile = isOn;
          });
        }

        function isPromptOpen(): boolean {
          return activeDocument.querySelector(PROMPT_SELECTOR) !== null;
        }

        async function closePrompt(): Promise<void> {
          if (!isPromptOpen()) {
            return;
          }

          await pressKey({ key: 'Escape' });
          await waitUntil({ message: 'the Smart Rename prompt did not close', predicate: () => !isPromptOpen(), timeoutInMilliseconds: waitTimeoutInMilliseconds });
        }

        const folder = app.vault.getFolderByPath('replace-rename-file') ?? await app.vault.createFolder('replace-rename-file');
        const file = await app.vault.create(`${folder.path}/f2-target.md`, 'Body\n');
        const leaf = app.workspace.getLeaf(true);

        try {
          await leaf.openFile(file, { active: true, state: { mode: 'source' } });
          app.workspace.setActiveLeaf(leaf, { focus: true });
          const view = app.workspace.getActiveViewOfType(obsidianModule.MarkdownView);
          if (view?.file !== file) {
            throw new Error('The note is not the active markdown view');
          }

          function isInlineTitleFocused(): boolean {
            return view?.inlineTitleEl.ownerDocument.activeElement === view?.inlineTitleEl;
          }

          async function focusEditor(): Promise<void> {
            view?.editor.focus();
            await waitUntil({ message: 'the editor did not take focus', predicate: () => view?.editor.hasFocus() ?? false, timeoutInMilliseconds: waitTimeoutInMilliseconds });
          }

          // On: F2 opens the `Smart Rename` prompt.
          await setReplacement(true);
          await focusEditor();
          activeWindow.focus();
          await pressKey({ key: 'F2' });
          await waitUntil({ message: 'F2 did not open the Smart Rename prompt', predicate: isPromptOpen, timeoutInMilliseconds: waitTimeoutInMilliseconds });
          const didF2OpenPromptWhenOn = isPromptOpen();
          await closePrompt();

          // Still on: a click on the inline title edits it in place.
          await clickElement({ element: view.inlineTitleEl });
          await sleep(SETTLE_IN_MILLISECONDS);
          const didClickFocusInlineTitle = isInlineTitleFocused();
          const didClickOpenPrompt = isPromptOpen();
          await closePrompt();

          // Off: F2 is the built-in command again.
          await setReplacement(false);
          await focusEditor();
          await pressKey({ key: 'F2' });
          await sleep(SETTLE_IN_MILLISECONDS);
          const didF2OpenPromptWhenOff = isPromptOpen();
          const didF2FocusInlineTitleWhenOff = isInlineTitleFocused();
          await closePrompt();

          return { didClickFocusInlineTitle, didClickOpenPrompt, didF2FocusInlineTitleWhenOff, didF2OpenPromptWhenOff, didF2OpenPromptWhenOn };
        } finally {
          await setReplacement(false);
          await closePrompt();
          leaf.detach();
          await app.fileManager.trashFile(file);
        }
      },
      input: {
        pluginId: 'smart-rename',
        waitTimeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS
      },
      vaultPath: getTemporaryVault().path
    });

    expect(result.didF2OpenPromptWhenOn).toBe(true);
    expect(result.didClickFocusInlineTitle).toBe(true);
    expect(result.didClickOpenPrompt).toBe(false);
    expect(result.didF2OpenPromptWhenOff).toBe(false);
    expect(result.didF2FocusInlineTitleWhenOff).toBe(true);
  });
});
