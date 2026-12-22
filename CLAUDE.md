# CLAUDE.md

David Zhang's personal website. It is plain HTML, CSS and JavaScript in `docs/`, with no
build step.

## Files

- `docs/content.js`: all text, links and project pictures.
- `docs/strand.js`: the animated picture at the top of the page.
- `docs/index.html`: layout, styles and page behaviour.
- `docs/assets/share.png`: the picture that LinkedIn shows for a link to the site.

## Rules

- Take facts about David from his CV (`data/cv.yaml` in the `dzhang32/cv` repo). Do not
  invent any.
- Keep fonts, scripts and pictures in `docs/`. The page must not contact other servers.
- Remove camera and location data from a photo before you commit it.
- If the web address changes, update `og:url` and `og:image` in `docs/index.html`.

## Test

The tests need Google Chrome.

```bash
uv run --no-project --python 3.13 --with-requirements tests/requirements.txt pytest tests
```

## Git

- Use conventional commit prefixes (`feat:`, `fix:`, `docs:`, `build:`).
- A push to `master` runs the tests. If they pass, GitHub Actions deploys `docs/` to
  GitHub Pages.
