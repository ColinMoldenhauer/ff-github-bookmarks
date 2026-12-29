<img src="src/icons/icon.svg" width="72" alt="">

# Repo Bookmarks for GitHub

A Firefox extension that keeps a bookmark folder in sync with your GitHub repositories.

- Public, private and forked repositories in separate subfolders
- Choose the folder location and sync interval
- Exclude repositories by name or `*` pattern

Requires Firefox 140 or later (desktop). Not affiliated with or endorsed by GitHub.

## Settings

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/settings-dark.png">
  <img src="docs/settings-light.png" width="560" alt="Settings page with token, folder location, sync interval and excluded repositories">
</picture>

## Setup

1. [Create a fine-grained token](https://github.com/settings/personal-access-tokens/new): all repositories, read-only Metadata.
2. Paste it into the extension's settings page and save.

Manual changes inside the synced folder are overwritten when the repository list changes.

## Development

Load `src/manifest.json` via `about:debugging#/runtime/this-firefox` -> Load Temporary Add-on.

```
node test/test.js
npx web-ext lint --source-dir src
```

Pushes to `main` that change the extension publish a zip under Releases, versioned `<manifest version>.<build number>`.

See [PRIVACY.md](PRIVACY.md) for the data the extension handles.
