import type {
  PluginNoticeComponent,
  PluginNoticeComponentShowNoticeOptions
} from '@mnaoumov/obsidian-lib/components/plugin-notice-component';
import type { AsyncEventRef } from '@mnaoumov/typescript-lib/async-events';
import type {
  App,
  Command
} from 'obsidian';

import { resetObsidianLibState } from '@mnaoumov/obsidian-lib/obsidian-lib-state';
import { noopAsync } from '@mnaoumov/typescript-lib/function';
import { castTo } from '@mnaoumov/typescript-lib/object-utils';
import { waitForAllAsyncOperations } from '@mnaoumov/typescript-test-toolkit/async-operation-tracking';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import type { PluginSettingsComponent } from './plugin-settings-component.ts';

import { PluginSettings } from './plugin-settings.ts';
import {
  INVOKE_COMMAND_ID,
  RENAME_FILE_COMMAND_ID,
  RenameFileReplacementComponent
} from './rename-file-replacement-component.ts';

const PLUGIN_ID = 'smart-rename';
const FULL_INVOKE_COMMAND_ID = `${PLUGIN_ID}:${INVOKE_COMMAND_ID}`;

interface Fixture {
  readonly app: App;
  readonly component: RenameFileReplacementComponent;
  readonly emit: (name: SettingsEventName) => void;
  readonly libraryRecord: Map<string, unknown>;
  readonly offref: ReturnType<typeof vi.fn>;
  readonly settings: PluginSettings;
  readonly showNotice: ReturnType<typeof vi.fn>;
}

type SettingsEventName = 'loadSettings' | 'saveSettings';

beforeEach(() => {
  resetObsidianLibState();
});

afterEach(() => {
  vi.restoreAllMocks();
  resetObsidianLibState();
});

describe('RenameFileReplacementComponent', () => {
  it('should name the setting after the built-in Rename file command', () => {
    const { component } = createFixture();

    expect(component.getSettingName()).toBe('Replace the built-in Rename file');
    expect(component.getSettingDescription().textContent).toContain('Rename file');
  });

  it('should leave the built-in command alone while the setting is off', async () => {
    const { app, component } = createFixture();

    component.load();
    await waitForAllAsyncOperations();

    expect(component.isActive).toBe(false);
    expect(app.commands.findCommand(RENAME_FILE_COMMAND_ID)?.id).toBe(RENAME_FILE_COMMAND_ID);
    component.unload();
  });

  it('should answer the built-in command with Invoke and hide it from the palette while the setting is on', async () => {
    const { app, component, settings } = createFixture();
    settings.shouldReplaceRenameFile = true;

    component.load();
    await waitForAllAsyncOperations();

    expect(component.isActive).toBe(true);
    expect(app.commands.findCommand(RENAME_FILE_COMMAND_ID)?.id).toBe(FULL_INVOKE_COMMAND_ID);
    expect(app.commands.listCommands().map((command) => command.id)).not.toContain(RENAME_FILE_COMMAND_ID);
    component.unload();
  });

  it('should follow the setting on every settings save and load', async () => {
    const { app, component, emit, settings } = createFixture();
    component.load();
    await waitForAllAsyncOperations();

    settings.shouldReplaceRenameFile = true;
    emit('saveSettings');
    expect(app.commands.findCommand(RENAME_FILE_COMMAND_ID)?.id).toBe(FULL_INVOKE_COMMAND_ID);

    settings.shouldReplaceRenameFile = false;
    emit('loadSettings');
    expect(app.commands.findCommand(RENAME_FILE_COMMAND_ID)?.id).toBe(RENAME_FILE_COMMAND_ID);
    component.unload();
  });

  it('should stop listening to the settings when unloaded', async () => {
    const { component, offref } = createFixture();
    component.load();
    await waitForAllAsyncOperations();

    component.unload();

    expect(offref).toHaveBeenCalledTimes(2);
  });

  it('should offer the replacement once, and turn the setting on through the offer', async () => {
    const { component, settings, showNotice } = createFixture();

    component.load();
    await waitForAllAsyncOperations();

    expect(showNotice).toHaveBeenCalledOnce();
    const buttons = castTo<PluginNoticeComponentShowNoticeOptions | undefined>(showNotice.mock.calls[0]?.[1])?.buttons ?? [];
    expect(buttons[0]?.text).toBe('Replace the built-in Rename file (recommended)');
    await buttons[0]?.onClick();
    await waitForAllAsyncOperations();

    expect(settings.shouldReplaceRenameFile).toBe(true);
    expect(component.isActive).toBe(true);
    component.unload();
  });

  it('should not offer again once the offer was answered', async () => {
    const { component, libraryRecord, showNotice } = createFixture();
    libraryRecord.set('coreCommandReplacement', { 'rename-file': { isAnswered: true } });

    component.load();
    await waitForAllAsyncOperations();

    expect(showNotice).not.toHaveBeenCalled();
    component.unload();
  });
});

function createFixture(): Fixture {
  const builtInCommand: Command = { id: RENAME_FILE_COMMAND_ID, name: 'Rename file' };
  const invokeCommand: Command = { id: FULL_INVOKE_COMMAND_ID, name: 'Smart Rename: Invoke' };
  const commands: Record<string, Command> = {
    [FULL_INVOKE_COMMAND_ID]: invokeCommand,
    [RENAME_FILE_COMMAND_ID]: builtInCommand
  };
  const app = castTo<App>({
    commands: {
      commands,
      findCommand: (id: string): Command | null => commands[id] ?? null,
      listCommands: (): Command[] => Object.values(commands)
    }
  });

  const settings = new PluginSettings();
  const listeners = new Map<SettingsEventName, () => void>();
  const offref = vi.fn();
  const libraryRecord = new Map<string>();
  const pluginSettingsComponent = castTo<PluginSettingsComponent>({
    editAndSave: async (editor: (value: PluginSettings) => void): Promise<void> => {
      editor(settings);
      await noopAsync();
      listeners.get('saveSettings')?.();
    },
    getLibraryRecordValue: (key: string): unknown => libraryRecord.get(key),
    on: (name: SettingsEventName, callback: () => void): AsyncEventRef => {
      listeners.set(name, callback);
      return castTo<AsyncEventRef>({ asyncEventSource: { offref } });
    },
    setLibraryRecordValue: async (key: string, value: unknown): Promise<void> => {
      libraryRecord.set(key, value);
      await noopAsync();
    },
    settings,
    whenLoadedFromFile: noopAsync
  });

  const showNotice = vi.fn(() => ({ hide: vi.fn() }));
  const pluginNoticeComponent = castTo<PluginNoticeComponent>({ showNotice });

  const component = new RenameFileReplacementComponent({
    app,
    pluginId: PLUGIN_ID,
    pluginName: 'Smart Rename',
    pluginNoticeComponent,
    pluginSettingsComponent
  });

  return {
    app,
    component,
    emit: (name): void => {
      listeners.get(name)?.();
    },
    libraryRecord,
    offref,
    settings,
    showNotice
  };
}
