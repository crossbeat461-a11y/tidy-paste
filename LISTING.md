# Listing copy (for community.obsidian.md → Edit listing)

Paste these values in the developer dashboard.

## Important (automated review)

- **`manifest.json` → `description` must NOT contain the word `Obsidian`.**
- **`authorUrl`** must be a GitHub **profile** URL, not the plugin repository.
- **GitHub Release title** must include the version (e.g. `TidyPaste 1.1.1`). CI sets this on tag push.
- **Release assets** (`main.js`, `manifest.json`, `styles.css`) are published via GitHub Actions with **artifact attestations**.

## Short description

```
Clean text pasted from Word, a web selection, or a PDF copy into readable Markdown. Keeps headings, lists, and marker colors as six-color highlights. Does not open office or PDF files.
```

## Longer description (if available)

```
TidyPaste cleans text you copy from Word, a web page selection, or a PDF viewer, then pastes it as readable Markdown.
It does not open .doc, .docx, or .pdf files and does not clip a whole web page.
Regular paste keeps headings, lists, and links. Colored markers from Word or a web selection become Markdown highlights in one of six colors.
Paste as plain text keeps characters only.
Tracking query parameters are removed from links. Images are not fetched.
Scanned PDFs with no selectable text are out of scope.
Fully offline — no network requests except optional Buy Me a Coffee from settings.
```

## Suggested categories / tags

- Writing
- Editing
- Utility
