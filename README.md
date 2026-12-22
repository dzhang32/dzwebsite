# dzwebsite

My personal website: <https://dzhang32.github.io/dzwebsite/>

[![A DNA helix that runs into a software stack and then into a system of AI agents](docs/assets/share.png)](https://dzhang32.github.io/dzwebsite/)

The site is plain HTML, CSS and JavaScript, with no build step and no libraries. The
picture at the top is drawn on a canvas by [`docs/strand.js`](docs/strand.js). I developed
the site with the help of Claude Code.

## Run the site

```bash
python3 -m http.server --directory docs
```

Then open <http://localhost:8000>.

## Update the site

1. Edit the text and links in [`docs/content.js`](docs/content.js).
2. Run the tests. They need [uv](https://docs.astral.sh/uv/) and Google Chrome.

   ```bash
   uv run --no-project --python 3.13 --with-requirements tests/requirements.txt pytest tests
   ```

3. Push to `master`. If the tests pass, GitHub Actions deploys the site to GitHub Pages.

## Fonts

Mona Sans and Red Hat Mono, both under the SIL Open Font License. The licence files are in
[`docs/assets/fonts`](docs/assets/fonts).
