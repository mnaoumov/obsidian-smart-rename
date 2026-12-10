import type { PluginNoticeComponent } from '@mnaoumov/obsidian-lib/components/plugin-notice-component';
import type { App } from 'obsidian';

import { registerAsyncEvent } from '@mnaoumov/obsidian-lib/components/async-events-component';
import { CoreCommandReplacementComponent } from '@mnaoumov/obsidian-lib/components/core-command-replacement-component';

import type { PluginSettingsComponent } from './plugin-settings-component.ts';

/**
 * The id of Obsidian's `Rename file` command, which puts the inline title of the active note into edit mode. Its
 * default hotkey is `F2`.
 */
export const RENAME_FILE_COMMAND_ID = 'workspace:edit-file-title';

/**
 * The id this plugin's `Invoke` command is registered under, without the plugin id prefix.
 */
export const INVOKE_COMMAND_ID = 'invoke';

interface RenameFileReplacementComponentConstructorParams {
  readonly app: App;
  readonly pluginId: string;
  readonly pluginName: string;
  readonly pluginNoticeComponent: PluginNoticeComponent;
  readonly pluginSettingsComponent: PluginSettingsComponent;
}

/**
 * Lets the `Invoke` command take over Obsidian's `Rename file` command while the `Replace the built-in Rename file`
 * setting is on, so `F2` and any other hotkey on it open the `Smart Rename` prompt.
 *
 * Clicking the inline title does not go through the command, so it still renames the Obsidian way (and asks the rename
 * intent when that setting is on).
 */
export class RenameFileReplacementComponent extends CoreCommandReplacementComponent {
  private readonly pluginSettingsComponent: PluginSettingsComponent;

  public constructor(params: RenameFileReplacementComponentConstructorParams) {
    super({
      app: params.app,
      featureName: 'Rename file',
      isEnabledProvider: (): boolean => params.pluginSettingsComponent.settings.shouldReplaceRenameFile,
      pluginId: params.pluginId,
      pluginName: params.pluginName,
      pluginNoticeComponent: params.pluginNoticeComponent,
      pluginSettingsComponentProvider: (): PluginSettingsComponent => params.pluginSettingsComponent,
      replacementId: 'rename-file',
      replacements: [{ coreCommandId: RENAME_FILE_COMMAND_ID, pluginCommandId: INVOKE_COMMAND_ID }],
      turnOn: (): Promise<void> =>
        params.pluginSettingsComponent.editAndSave((settings) => {
          settings.shouldReplaceRenameFile = true;
        })
    });
    this.pluginSettingsComponent = params.pluginSettingsComponent;
  }

  public override onload(): void {
    super.onload();
    // Every save and load, whether from the settings tab, the offer or a synced `data.json`, re-reads the setting.
    registerAsyncEvent(
      this,
      this.pluginSettingsComponent.on('saveSettings', () => {
        this.refresh();
      })
    );
    registerAsyncEvent(
      this,
      this.pluginSettingsComponent.on('loadSettings', () => {
        this.refresh();
      })
    );
  }
}
