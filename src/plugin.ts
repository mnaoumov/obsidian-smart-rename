import { OpenBugReportCommandHandler } from '@mnaoumov/obsidian-lib/command-handlers/open-bug-report-command-handler';
import { OpenDemoVaultCommandHandler } from '@mnaoumov/obsidian-lib/command-handlers/open-demo-vault-command-handler';
import { PluginSettingsTabComponent } from '@mnaoumov/obsidian-lib/components/plugin-settings-tab-component';
import { PluginDataHandler } from '@mnaoumov/obsidian-lib/data-handler';
import { PluginBase } from '@mnaoumov/obsidian-lib/plugin/plugin';

import { InvokeCommandHandler } from './command-handlers/invoke-command-handler.ts';
import { InvokeOnLinkCommandHandler } from './command-handlers/invoke-on-link-command-handler.ts';
import { PluginSettingsComponent } from './plugin-settings-component.ts';
import { PluginSettingsTab } from './plugin-settings-tab.ts';
import { PluginSettings } from './plugin-settings.ts';
import { RenameFileReplacementComponent } from './rename-file-replacement-component.ts';
import { RenameIntentHooksComponent } from './rename-intent-hooks-component.ts';
import { SmartRenameComponent } from './smart-rename-component.ts';

export class Plugin extends PluginBase {
  protected override async onloadImpl(): Promise<void> {
    const dataHandler = new PluginDataHandler(this);
    const pluginSettingsComponent = this.addChild(
      new PluginSettingsComponent({
        dataHandler,
        pluginEventSource: this,
        pluginSettingsClass: PluginSettings
      })
    );
    this.pluginSettingsComponent = pluginSettingsComponent;
    const renameFileReplacementComponent = this.addChild(
      new RenameFileReplacementComponent({
        app: this.app,
        pluginId: this.manifest.id,
        pluginName: this.manifest.name,
        pluginNoticeComponent: this.pluginNoticeComponent,
        pluginSettingsComponent
      })
    );
    this.addChild(
      new PluginSettingsTabComponent({
        commandHandlerComponent: this.commandHandlerComponent,
        // Each context menu holds one entry of this plugin, and a submenu around one entry is only an extra click.
        defaultShouldAddCommandsToSubmenu: false,
        gitHubRepo: 'mnaoumov/obsidian-smart-rename',
        plugin: this,
        pluginSettingsTab: new PluginSettingsTab({
          plugin: this,
          pluginSettingsComponent,
          renameFileReplacementComponent
        })
      })
    );
    const smartRenameComponent = this.addChild(
      new SmartRenameComponent({
        app: this.app,
        pluginNoticeComponent: this.pluginNoticeComponent,
        pluginSettingsComponent,
        resourceLockComponent: this.resourceLockComponent
      })
    );
    this.addChild(
      new RenameIntentHooksComponent({
        app: this.app,
        pluginSettingsComponent,
        smartRenameComponent
      })
    );
    await this.commandHandlerComponent.registerCommandHandlers(() => [
      new InvokeCommandHandler({
        pluginSettingsComponent,
        smartRenameComponent
      }),
      new InvokeOnLinkCommandHandler({
        app: this.app,
        pluginNoticeComponent: this.pluginNoticeComponent,
        pluginSettingsComponent,
        smartRenameComponent
      }),
      new OpenBugReportCommandHandler({
        app: this.app,
        gitHubRepo: 'mnaoumov/obsidian-smart-rename',
        pluginId: this.manifest.id
      }),
      new OpenDemoVaultCommandHandler({
        app: this.app,
        pluginId: this.manifest.id,
        pluginNoticeComponent: this.pluginNoticeComponent,
        pluginVersion: this.manifest.version
      })
    ]);
  }
}
