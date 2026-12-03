# Model Group Fold

[简体中文](README.zh.md) · [Releases](https://github.com/zzc775/dsh-model-group-fold/releases) · [Original project](https://github.com/kuangry/dsh-model-group-fold)

A DeepSeek Harness Web plugin that folds provider groups in the composer's model picker into compact rounded cards. It decorates the host's existing picker; model selection remains handled by DSH.

## Features

- Separates providers into rounded cards with clearer model-row fills, borders, counts, and disclosure indicators. Colors follow DSH's light and dark theme tokens.
- Each time the picker opens, the current model's provider is expanded and other providers are folded. Fold choices last for that picker session only; they are not saved across menu openings.
- Search temporarily expands providers and suspends manual folding. Clearing the query restores the fold choices made in the current session, even if searching temporarily removed a group from the results.
- **Locate current model** expands its provider, scrolls to the model, and moves focus there. It is unavailable when the current model is absent from the filtered results or its model button is disabled.
- Keeps native model buttons, names, badges, disabled/pending states, and selection handling. Keyboard and pointer highlighting follow the active interaction and focus instead of leaving a stale row highlighted.

## Install

The recommended method is to install a local plugin folder from the Release ZIP.

1. Download the plugin ZIP from the [v0.2.0 Release](https://github.com/zzc775/dsh-model-group-fold/releases/tag/v0.2.0) and extract it to a stable local directory.
2. In DSH, open **Plugins**, choose **Add plugin**, and select the extracted plugin directory. Select the directory containing both `package.json` and `cordis.patch.yml`—not the ZIP file or its parent directory.
3. Enable `dsh-model-group-fold`. Refresh the DSH page, then open the composer's model picker and its model list.

Normal use requires neither Node.js nor pnpm. The plugin keeps the original package ID, `dsh-model-group-fold`. If the original is already installed, replace that installation rather than adding a second copy: disable/remove the original entry before adding this fork, or update the files in the local directory already used by that entry.

### Install from this fork's source

If you prefer to clone the repository:

```sh
git clone https://github.com/zzc775/dsh-model-group-fold.git
```

Then use **Plugins → Add plugin** to select the cloned `dsh-model-group-fold` directory and enable it. No dependency installation or build is needed for use.

### Update or remove

To update a local-folder installation, disable the plugin and replace its files in the same directory with the new Release's plugin files. Restart DSH, confirm that the plugin is enabled, and refresh the DSH page. Keep the original folder path so the existing plugin entry continues to point to it; do not keep both versions enabled.

To remove it, disable and remove its entry from **Plugins**. Delete the local folder afterward if it is no longer needed. Disabling the plugin removes its styles, event handlers, and temporary attributes, restoring the host picker.

## Keyboard reference

These entries describe unmodified keys unless stated otherwise. While searching, providers stay expanded and the heading's folding keys do not change their state.

| Focus | Key | Action |
| --- | --- | --- |
| Provider heading | `Enter` or `Space` | Expand or fold that provider. |
| Provider heading | `←` | Fold the provider. |
| Provider heading | `→` | Expand it; if already expanded, focus its first enabled model. |
| Provider heading or model row | `↑` / `↓` | Move through visible provider headings and enabled model rows, wrapping at either end. |
| Provider heading or model row | `Home` / `End` | Move to the first / last visible heading or enabled model row. |
| Model row | `←` | Move focus to its provider heading. |
| Model row | `Enter`, `Space`, or `Tab` | Activate the focused model using the host button behavior. |
| Search field | `↑` / `↓` | Browse visible model results while keeping search focus. When every group is folded, navigate provider headings instead. |
| Empty search field | `←` | Move focus to the provider controls. With text in the field, retain normal caret movement. |
| Search field | `Enter` or forward `Tab` | Select the highlighted result. If groups are folded, select only a visible enabled model; with no visible model, focus a provider heading instead. |
| Search field | `Home` / `End` | Retain normal text-editing behavior. |
| Menu | `Escape` or `Shift+Tab` | Use DSH's normal back/close behavior. |
| Locate button | `Enter` or `Space` | Locate and focus the current model. |

## Compatibility

The manifest declares DSH compatibility `>=0.2.2-rc.3 <0.3.0`. This fork has been used locally with DSH `0.2.2-rc.5`; other versions in that range have not all been verified.

The plugin depends on the host model picker's DOM structure. A DSH UI change may require an update. Another plugin that replaces or substantially restyles the same picker may conflict.

## Troubleshooting

| Problem | Check |
| --- | --- |
| No effect or the plugin cannot be added | Check that the selected folder contains both `package.json` and `cordis.patch.yml`, the plugin is enabled in the current profile, and you have opened the model list in the composer. |
| The old interface remains after an update | Close the picker, refresh the page, and restart DSH after replacing installed files. Check that the existing entry points to the directory you updated. |
| Locate current model is unavailable | Clear the search query. The current model may be filtered out or its button may be disabled while DSH is processing a selection. |
| Groups fold again after reopening | This is expected: fold choices are scoped to one menu session. |
| Layout or keyboard behavior conflicts | Disable other model-picker modifications and reopen the picker. When reporting an issue, include the DSH/plugin versions and reproduction steps. |

## Development and checks

There is no build step and no runtime npm dependency. Development requires Node.js and pnpm. The DOM regression tests use `jsdom` as a development dependency; they exercise state, keyboard behavior, accessibility attributes, and cleanup, but do not verify real-browser screenshots or visual layout.

```sh
pnpm install --frozen-lockfile
pnpm test
node --check client.js
git diff --check
```

See the [changelog](CHANGELOG.md) for release changes.

## Credits and license

This fork is based on [kuangry's original dsh-model-group-fold](https://github.com/kuangry/dsh-model-group-fold). Thanks to the original author. The project is distributed under the MIT License; see [`LICENSE`](LICENSE).
