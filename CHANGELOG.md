# CHANGELOG

## 2.10.0

This release has 1 new feature, 3 fixes, 2 improvements and 2 documentation changes. 9 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### New

- **commands:** add `Request a feature` and `Start a discussion`

### Fixed

- **settings:** never save the defaults over settings that could not be read
- **aliases:** add the old title as an alias when `aliases` holds a single text value instead of a list
- **manifest:** give manifest.json the README's one-line description

### Improved

- **notices:** hide informative notices, the update notice included, by themselves after 10 seconds
- **notices:** fit the buttons of the update notice on one line

### Documentation

- add .env.example with every key of .env
- **demo-vault:** leave the start-note welcome out of the docs site

## 2.9.0

This release has 2 new features and 3 documentation changes. 7 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### New

- **settings:** replace the built-in `Rename file` command with `Smart Rename`
- **settings:** link the update notice straight to the repository changelog

### Documentation

- **agents:** name the film capture and the docs site build
- **readme:** move to the four-audience shape with the rename film as hero
- build the documentation site from the demo vault

## 2.8.0

This release has 3 new features, 1 fix and 3 documentation changes. 4 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### New

- **settings:** add the command switches for the context-menu commands
- make the frontmatter title key configurable
- update the title key and first header only when they show the old title

### Fixed

- **rename-intent:** ask the rename intent on an explorer rename in Obsidian 1.16

### Documentation

- **readme:** add the missing comma to the Debugging section
- write command names as one code span
- say the Open demo vault command is desktop-only

## 2.7.1

This release has 4 documentation changes. 5 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### Documentation

- **readme:** refresh the See also section
- use the plugin badge line in the README
- **changelog:** describe the 1.1.1 release
- **changelog:** regroup the published release notes for readers

## 2.7.0

This release has 1 new feature, 1 fix and 2 documentation changes. 3 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### New

- skip the rename prompt when naming a just-created Untitled note

### Fixed

- keep rename paths readable and actions on one row

### Documentation

- make issue attachments optional and strongly encouraged
- link to the Obsidian resources page

## 2.6.0

This release has 3 new features and 4 documentation changes. 7 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### New

- add a Report a bug command
- ask the rename intent on Obsidian's own rename surfaces
- refuse Windows device names and trailing dots in the rename dialog

### Documentation

- **readme:** point bug reports at the Report a bug command
- add issue-filing instructions for AI agents
- **readme:** combine related resources and plugin comparisons
- list similar plugins in the README

## 2.5.1

This release has 1 fix and 4 documentation changes. 10 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### Fixed

- **demo-vault:** load the demo setup helpers from @mnaoumov/obsidian-lib

### Documentation

- shorten the debugging section
- **readme:** lead the Debugging section with `Advanced Debug Mode`
- mark plugin names as code
- mark plugin names as code in prose, comments and the changelog

## 2.5.0

This release has 1 new feature, 4 fixes and 11 documentation changes. 18 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### New

- **rename:** put the five post-rename steps in the rename prompt as per-rename checkboxes

### Fixed

- **smart-rename:** merge the backlink rewrite fix
- **deps:** float the transitive devalue past GHSA-9rgm-9g3h-6x36
- **tests:** size the two shared wait ceilings under the per-eval cap
- **build:** wire build:compile to buildCompile and drop the duplicate leaf script

### Documentation

- **screenshots:** merge the frame 2 caption that fits both frames
- **agents:** merge the backlink snapshot key note
- **screenshots:** merge the mobile rename-prompt re-capture
- **agents:** record why the mobile prompt frame does not raise the soft keyboard
- **agents:** record the per-eval cap trap behind the shared wait ceilings
- replace the private rule-id citations with what they assert
- name the library and the sibling plugins so a reader can resolve them
- replace the private tracker references with what they pointed at
- **agents:** name the branch gate in the commands section
- say where the debug command is run
- **screenshots:** re-capture the desktop rename-prompt set

## 2.4.1

This release has 1 fix.

### Fixed

- **deps:** move to `obsidian-integration-testing` 11 and drop the brace-expansion override

## 2.4.0

This release has 1 new feature and 1 fix. 2 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### New

- **command:** smart rename the note a link points at, from the cursor

### Fixed

- **settings:** point the Filename Heading Sync link at community.obsidian.md

## 2.3.4

This release has 1 fix and 5 documentation changes. 6 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### Fixed

- override deepmerge-ts to clear GHSA-ggr8-5vv4-36mx

### Documentation

- **demo-vault:** unwrap the notes so Obsidian stops rendering a break per line
- **readme:** render the same in Obsidian's plugin page as on `GitHub`
- **demo-vault:** give the demo vault its code buttons
- show the screenshots in the README
- capture the community-store screenshot set

## 2.3.3

This release has 1 new feature and 1 documentation change.

### New

- **demo-vault:** migrate to `obsidian-dev-utils` 93.3.1 and adopt the authoring convention

### Documentation

- make the demo vault the documentation, in the standard layout

## 2.3.2

This release has maintenance changes only. 1 maintenance commit (tests, build, CI, refactoring, dependencies) is not listed.

## 2.3.1

This release has maintenance changes only. 3 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

## 2.3.0

This release has 1 documentation change. 2 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### Documentation

- fix the demo vault download instructions

## 2.2.10

This release has 1 fix.

### Fixed

- pass plugin notice component to rename operations

## 2.2.9

This release has maintenance changes only. 2 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

## 2.2.8

This release has maintenance changes only. 1 maintenance commit (tests, build, CI, refactoring, dependencies) is not listed.

## 2.2.7

This release has 1 fix. 2 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### Fixed

- **demo-vault:** export invoke() from startup script; add Invocables folder

## 2.2.6

This release has 7 documentation changes. 1 maintenance commit (tests, build, CI, refactoring, dependencies) is not listed.

### Documentation

- standardize demo-vault README
- drop per-plugin demo-vault setup notes (bootstrap covered by the `obsidian-dev-utils` harness)
- unnumber demo-vault setup notes
- **demo-vault:** number the `Smart Rename` demo vault example notes
- **demo-vault:** create the `Smart Rename` demo vault
- update
- migrate to AGENTS.md

## 2.2.5

This release has maintenance changes only. 8 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

## 2.2.4

This release has maintenance changes only. 1 maintenance commit (tests, build, CI, refactoring, dependencies) is not listed.

## 2.2.3

This release has maintenance changes only. 1 maintenance commit (tests, build, CI, refactoring, dependencies) is not listed.

## 2.2.2

This release has maintenance changes only. 1 maintenance commit (tests, build, CI, refactoring, dependencies) is not listed.

## 2.2.1

This release has maintenance changes only. 1 maintenance commit (tests, build, CI, refactoring, dependencies) is not listed.

## 2.2.0

This release has 2 new features. 1 maintenance commit (tests, build, CI, refactoring, dependencies) is not listed.

### New

- allow configuring preserving old titles re #14
- add setting groups

## 2.1.14

This release has maintenance changes only. 1 maintenance commit (tests, build, CI, refactoring, dependencies) is not listed.

## 2.1.13

This release has maintenance changes only. 1 maintenance commit (tests, build, CI, refactoring, dependencies) is not listed.

## 2.1.12

This release has maintenance changes only. 1 maintenance commit (tests, build, CI, refactoring, dependencies) is not listed.

## 2.1.11

This release has maintenance changes only. 1 maintenance commit (tests, build, CI, refactoring, dependencies) is not listed.

## 2.1.10

This release has maintenance changes only. 3 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

## 2.1.9

This release has 1 fix. 1 maintenance commit (tests, build, CI, refactoring, dependencies) is not listed.

### Fixed

- build

## 2.1.8

This release has maintenance changes only. 1 maintenance commit (tests, build, CI, refactoring, dependencies) is not listed.

## 2.1.7

- Minor changes

## 2.1.6

- Minor changes

## 2.1.5

- Minor changes

## 2.1.4

- Minor changes

## 2.1.3

- Minor changes

## 2.1.2

- Minor changes

## 2.1.1

- Minor changes

## 2.1.0

This release has 4 other changes.

### Other changes

- shouldSupportNonMarkdownFiles config
- Update settings UI
- Don't edit non-md files
- Fix validation for default invalid char

## 2.0.27

- Minor changes

## 2.0.26

- Minor changes

## 2.0.25

This release has 1 other change.

### Other changes

- Use getOsAndObsidianUnsafePathCharsRegExp

## 2.0.24

- Minor changes

## 2.0.23

- Minor changes

## 2.0.22

- Minor changes

## 2.0.21

- Minor changes

## 2.0.20

- Improve performance

## 2.0.19

This release has 1 other change.

### Other changes

- Fix initialization

## 2.0.18

- Minor changes

## 2.0.17

- Minor changes

## 2.0.16

- Minor changes

## 2.0.15

This release has 2 other changes.

### Other changes

- New template
- `ESLint` template

## 2.0.14

- Minor changes

## 2.0.13

- Minor changes

## 2.0.12

- Minor changes

## 2.0.11

This release has 1 other change.

### Other changes

- Update template

## 2.0.10

- Minor changes

## 2.0.9

- Minor changes

## 2.0.8

- Minor changes

## 2.0.7

- Minor changes

## 2.0.6

- Minor changes

## 2.0.5

- Minor changes

## 2.0.4

- Minor changes

## 2.0.3

This release has 1 other change.

### Other changes

- Avoid default exports

## 2.0.2

- Minor changes

## 2.0.1

- Minor changes

## 2.0.0

This release has 5 other changes.

### Other changes

- Add support to case changing
- Check for title starting with dot
- Add file menu
- Handle link from the same file
- Use newer prompt

## 1.1.2

- Minor changes

## 1.1.1

- No change in behavior: the plugin was moved onto a new build template (sources under `src/`, a TypeScript `esbuild` build and a new `ESLint` setup).

## 1.1.0

- Improve performance
- Add process of invalid title characters
- Store invalid title as an alias
- Store title into title frontmatter key
- Store title into first heading

## 1.0.1

- Applied suggestions after code review

## 1.0.0

- Initial version
