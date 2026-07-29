# The Blind Tarot — GitHub Pages Deployment Checklist

## Assumption

These instructions assume the repository's GitHub Pages source is configured as **Deploy from a branch**, using the active site branch (normally `main`) and the folder **`/ (root)`**.

## Before replacing the live site

1. Preserve the current repository state by creating a backup branch, tag, or downloaded ZIP.
2. Confirm the current live site and at least one historical card route work, for example:
   - `https://theblindtarot.com/`
   - `https://theblindtarot.com/cards/zg92.html`
3. Extract the repository-ready ZIP into a new local folder.
4. Confirm these items are at the top level of the extracted folder:
   - `index.html`
   - `CNAME`
   - `.nojekyll`
   - `assets/`
   - `cards/`

## Recommended replacement method

Use a local clone or GitHub Desktop rather than uploading the ZIP itself. GitHub does not extract ZIP archives placed in a repository.

1. Clone the existing website repository.
2. Keep the clone's hidden `.git` directory.
3. Remove the old tracked website files from the working tree.
4. Copy **all contents** of the extracted repository-ready package into the repository root, including the hidden `.nojekyll`, `.gitignore`, and `.gitattributes` files.
5. Review the changes. The root `CNAME` file must contain exactly:

   ```text
   theblindtarot.com
   ```

6. Commit the replacement, for example:

   ```text
   Deploy The Blind Tarot website V0 R1 P0
   ```

7. Push the commit to the branch configured for GitHub Pages.

## Git command outline

Run these commands from the existing local repository only after making a backup:

```bash
git status
git pull

git switch -c backup-before-blind-tarot-v0r1p0
git push -u origin backup-before-blind-tarot-v0r1p0

git switch main
git rm -r .
# Copy the extracted repository-ready files into this folder now.
git add -A
git status
git commit -m "Deploy The Blind Tarot website V0 R1 P0"
git push origin main
```

Replace `main` if the repository publishes from another branch.

## GitHub Pages settings

In **Repository → Settings → Pages**, confirm:

- Source: **Deploy from a branch**
- Branch: the branch you pushed, normally `main`
- Folder: **`/ (root)`**
- Custom domain: **`theblindtarot.com`**
- Enforce HTTPS: enabled after GitHub confirms the certificate/domain status

Do not change the domain's DNS records merely because the website files changed. The host remains GitHub Pages.

## Post-deployment verification

After GitHub Pages finishes publishing, test:

1. `https://theblindtarot.com/`
2. `https://theblindtarot.com/home.html`
3. `https://theblindtarot.com/record.html?code=zg92`
4. `https://theblindtarot.com/reveal.html?code=zg92`
5. `https://theblindtarot.com/cards/zg92.html`
6. one or two additional printed-card routes
7. mobile layout and QR scanning
8. the browser-local record and archive workflow

A Pages update can take several minutes to become visible. A cached browser may need a hard refresh.

## Rollback

If the deployment fails, restore the backup branch or revert the deployment commit. Because this is a static site, reverting the repository tree returns the previous website files without changing DNS.

## Official references

- Configuring a publishing source: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
- Managing a custom domain: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site
- Troubleshooting Pages 404 errors: https://docs.github.com/en/pages/getting-started-with-github-pages/troubleshooting-404-errors-for-github-pages-sites
