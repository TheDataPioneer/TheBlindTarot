# The Blind Tarot — GitHub Pages Repository

This repository tree is the **deployable static website** for [TheBlindTarot.com](https://theblindtarot.com/).

## Publishing configuration

This package is prepared for:

- **GitHub Pages source:** Deploy from a branch
- **Branch:** `main` (or the repository's active Pages branch)
- **Folder:** `/ (root)`
- **Custom domain:** `theblindtarot.com`

The entry page, `index.html`, is intentionally located at the repository root. The root also contains:

- `CNAME` for the custom domain;
- `.nojekyll` so GitHub Pages serves the generated static files directly;
- `404.html` for the custom error page;
- all 78 preserved `/cards/<code>.html` routes used by the original QR codes.

## Important

Do **not** upload the entire source-and-development package to this repository root. That package contains a nested `public/` directory. This repository-ready release already places the contents of `public/` at the correct top level.

For future design or content changes, edit and rebuild the full source package, then replace this generated repository tree with the newly built `public/` output.

## Deployment

Read [`project-docs/DEPLOYMENT_CHECKLIST.md`](project-docs/DEPLOYMENT_CHECKLIST.md) before replacing the currently published site.
