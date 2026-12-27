# Dipankar Sarkar · Portfolio v4.1.0

[Production](https://dsdipu.vercel.app/) serves the static web directory from main. The articles, resources, CV and media are included. The public /admin page links to a separate dashboard on your own computer. No ChatGPT login, cloud database or GitHub token is needed to edit locally.

## Start the dashboard

Install Git and Node.js 22.13+ (24 LTS recommended). Run in a terminal on the computer you use to edit.

```sh
git clone https://github.com/dsdipu/portfolioV2.git
cd portfolioV2
npm ci
npm run setup
npm start
```

Choose a username and enter a unique password of at least 12 characters twice. The terminal hides the password. Open http://127.0.0.1:4173/admin and sign in. On subsequent visits just run npm start from the repository root. Use Ctrl+C to stop. To reset the password, stop the server, run npm run setup again and confirm the replacement.

The server listens only on IPv4 loopback. Keep it local. Do not forward the port. A salted scrypt hash and username live in .env. Drafts, revision history and staged media live under .local. Both are excluded from Git and deployment. Keep private backups on your device. Signing out or restarting ends the session.

## Edit and release

1. Save draft keeps changes on this computer. Preview checks the editor state. Local history persists across restarts and does not automatically follow changes made to the repository on another machine.
2. Build locally updates academic-site/app/content.json, selected uploads and the web export. Check the result at http://127.0.0.1:4173/. The source in Git is public, including hidden entries and old uploads. Never build confidential data into the project.
3. Update the footer version in Site settings for a release. Run npm run build from the root, review git status and git diff, then commit the intended source and web changes on a release branch. Open a pull request and merge into main after checking the Vercel preview. This is the production release step. Do not force-add ignored files.

The contact form prepares a draft for the visitor's mail or WhatsApp app. The visitor reviews and sends it there.

## Recovery

The original design is at e18cd67, the first research design at f7f8179, the expanded profile at 80ca54c and v4.0.0 at 9145d99. Inspect any revision with `git worktree add --detach ../portfolio-review COMMIT`. To undo a release, use `git revert -m 1 MERGE_SHA` on a new branch and review the result before merging. Older versions may contain outdated contact details and login links.
