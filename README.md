# Dipankar Sarkar · Portfolio v4.0.0

The production URL is https://dsdipu.vercel.app/. The Vercel project publishes the web directory. The full articles, course material, media and print-friendly CV are included in this repository. Only the public site is served by Vercel. /admin opens the owner dashboard on ChatGPT Sites.

## Publishing and recovery

The source is in academic-site. Use Node 22.13+ and npm ci in that directory, then run node build-web.cjs from the repository root to regenerate the public release. Check generated files before committing. Deploy by merging a reviewed release branch into main. Never add passwords or service credentials to the repository.

Git history retains the previous designs. The original portfolio is at e18cd67. The first research design is f7f8179 and the expanded profile is 80ca54c. To inspect a revision, use git worktree add --detach ../portfolio-review COMMIT. To revert a merged release without rewriting history, revert its merge commit with git revert -m 1 on a separate branch. Older versions can contain outdated personal contact details. Review them before any republication.

The dashboard uses ChatGPT sign-in and a server-side owner record. Existing owner access is preserved. A fresh database needs the owner record provisioned before the admin can sign in. Uploaded media is stored separately in R2. Use history and backups for content recovery. The optional GitHub backup integration requires a site secret and does not merge branches.