/**
 * @file
 *
 * The global setup of the capture projects: `obsidian-integration-testing`'s own, with the plugin's
 * `data.json` seeded before Obsidian opens the vault.
 *
 * `@mnaoumov/obsidian-lib`'s `CoreCommandReplacementComponent` offers once at load to replace the built-in
 * `Rename file`, as a notice with three buttons. A fresh vault has never answered it, so without the seed
 * the notice sits over the top of every frame. The seed marks it answered in the library's reserved record
 * (`__obsidianLib.coreCommandReplacement`, keyed by the replacement id), which the plugin reads at its first
 * load: no reload is needed, and none is allowed on Android.
 */

import { createSetup } from 'obsidian-integration-testing/vitest-global-setup-plugin';

const PLUGIN_ID = 'smart-rename';
const REPLACEMENT_ID = 'rename-file';

export const { setup, teardown } = createSetup({
  populate: () => ({
    [`.obsidian/plugins/${PLUGIN_ID}/data.json`]: JSON.stringify({
      __obsidianLib: {
        coreCommandReplacement: {
          [REPLACEMENT_ID]: { isAnswered: true }
        }
      }
    })
  })
});
