import type {
  App as AppOriginal,
  Command,
  PluginManifest
} from 'obsidian';

import { CommandHandlerComponent } from '@mnaoumov/obsidian-lib/command-handlers/command-handler-component';
import { noopAsync } from '@mnaoumov/typescript-lib/function';
import { castTo } from '@mnaoumov/typescript-lib/object-utils';
import { strictProxy } from '@mnaoumov/typescript-test-toolkit/strict-proxy';
import { App } from 'obsidian-test-mocks/obsidian';
import {
  afterEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

vi.mock('obsidian', async (importOriginal) => {
  const actual = await importOriginal<typeof import('obsidian')>();
  return {
    ...actual,
    // eslint-disable-next-line prefer-arrow-callback -- constructor stub needs `function` to be used with `new`.
    Notice: vi.fn(function NoticeStub() {
      return {
        // Click tracking is installed on the notice's containerEl by `@mnaoumov/obsidian-lib`.
        // So the stub exposes an element with addEventListener for showNotice to attach to.
        // The Rename file replacement offer needs explicit close, so the library also adds classes to it.
        containerEl: { addClass: vi.fn(), addEventListener: vi.fn() },
        hide: vi.fn(),
        setMessage: vi.fn()
      };
    })
  };
});

// eslint-disable-next-line import-x/first -- vi.mock must precede imports.
import { Plugin } from './plugin.ts';

interface AppWithCommands {
  // eslint-disable-next-line typescript-dev-toolkit/readonly-interface-members -- The test assigns the stub registry the mock lacks.
  commands: unknown;
}

interface CommandsHolder {
  readonly commands__: Map<string, Command>;
}

function createApp(): AppOriginal {
  return createAppMock().asOriginalType__();
}

function createAppMock(options?: Parameters<typeof App.createConfigured__>[0]): App {
  const appMock = App.createConfigured__(options);
  appMock.workspace.onLayoutReady = vi.fn((callback: () => void) => {
    callback();
  });
  // Not on the mock: the rename intent hooks patch them, and a patch needs the member to exist.
  const fileManager = appMock.asOriginalType__().fileManager;
  fileManager.promptForFileRename = vi.fn(noopAsync);
  fileManager.createNewFile = vi.fn();
  // Not on the mock: the Rename file replacement reads the built-in command's name and patches the lookups.
  castTo<AppWithCommands>(appMock).commands = {
    commands: {},
    findCommand: vi.fn(),
    listCommands: vi.fn(() => [])
  };
  return appMock;
}

async function createLoadedPlugin(app: AppOriginal): Promise<Plugin> {
  const plugin = new Plugin(app, createManifest());
  await plugin.onload();
  return plugin;
}

function createManifest(): PluginManifest {
  return strictProxy<PluginManifest>({
    // eslint-disable-next-line unicorn/name-replacements -- Obsidian's own `PluginManifest` member.
    dir: 'plugins-root/smart-rename',
    id: 'smart-rename',
    name: 'Smart Rename',
    version: '1.0.0'
  });
}

afterEach(() => {
  vi.clearAllMocks();
});

describe('Plugin', () => {
  it('should create a plugin instance', async () => {
    const plugin = await createLoadedPlugin(createApp());
    expect(plugin).toBeInstanceOf(Plugin);
  });

  it('should register the smart rename command via its child command handler', async () => {
    const plugin = new Plugin(createApp(), createManifest());
    const addCommandSpy = vi.spyOn(plugin, 'addCommand');
    await plugin.onload();
    expect(addCommandSpy).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'invoke', name: 'Invoke' })
    );
  });

  it('should register the open demo vault command via its command handler', async () => {
    const plugin = new Plugin(createApp(), createManifest());
    const addCommandSpy = vi.spyOn(plugin, 'addCommand');
    await plugin.onload();
    expect(addCommandSpy).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'open-demo-vault' })
    );
  });

  it('should register the report bug command via its command handler', async () => {
    const plugin = new Plugin(createApp(), createManifest());
    const addCommandSpy = vi.spyOn(plugin, 'addCommand');
    await plugin.onload();
    expect(addCommandSpy).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'report-bug' })
    );
  });

  it('should add the plugin settings tab via its child component', async () => {
    const plugin = new Plugin(createApp(), createManifest());
    const addSettingTabSpy = vi.spyOn(plugin, 'addSettingTab');
    await plugin.onload();
    expect(addSettingTabSpy).toHaveBeenCalled();
  });

  it('should attach the command switches with the menu entries kept out of a submenu by default', async () => {
    const setCommandSwitchesSpy = vi.spyOn(CommandHandlerComponent.prototype, 'setCommandSwitches');
    await createLoadedPlugin(createApp());

    const commandSwitches = setCommandSwitchesSpy.mock.lastCall?.[0];
    expect(commandSwitches?.shouldAddCommandsToSubmenu).toBe(false);
  });

  it('should wire the registered command to check the active file via the smart rename component', async () => {
    const appMock = createAppMock({ files: { 'OldTitle.md': '# OldTitle' } });
    const activeFile = appMock.vault.getFileByPath('OldTitle.md');
    appMock.workspace.getActiveFile = vi.fn(() => activeFile);
    const plugin = await createLoadedPlugin(appMock.asOriginalType__());

    const command = castTo<CommandsHolder>(plugin).commands__.get('invoke');
    if (!command) {
      throw new Error('invoke command was not registered');
    }

    expect(command.checkCallback?.(true)).toBe(true);
  });
});
