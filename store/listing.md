# Store listing draft

**Name:** Repo Bookmarks for GitHub

**Summary:** Keeps a bookmark folder in sync with your GitHub repositories, public and private.

**Description:**

Stop bookmarking repositories by hand. This extension creates a "GitHub repos" folder and keeps it up to date as you create, rename or delete repositories.

- Separate subfolders for public, private and forked repositories
- Put the folder wherever you like
- Choose how often it syncs
- Exclude repositories by name or pattern

You need a fine-grained personal access token with read-only Metadata permission. It is stored in your Firefox profile and sent only to api.github.com. There is no tracking.

Changes you make inside the synced folder are overwritten.

Not affiliated with or endorsed by GitHub.

**Category:** Bookmarks

**Notes for reviewers:** Create a fine-grained token on any GitHub account (All repositories, read-only Metadata), paste it into the settings page and click "Save and sync now". A "GitHub repos" folder appears on the Bookmarks Toolbar. No build step; the source is submitted as is.
