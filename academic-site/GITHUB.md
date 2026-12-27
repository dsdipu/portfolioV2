# Portfolio version history

Extract this ZIP into its own empty folder. With Git and Node 22.13+ installed, run `node github-backup.mjs` there. This clones dsdipu/portfolioV2 into a sibling folder named portfolioV2-research and commits academic-site on a new local research-portfolio branch based on e18cd67a7de056a42fd59136194c076d1f48ee3f. Review it and run `git push -u origin research-portfolio` from that clone. Main and the original website files stay unchanged. Review all exported content and media before pushing to a public repo.

For later backups extract the ZIP over academic-site on that branch, review git status, then add, commit and push. To view the previous portfolio use main. To restore earlier content on Sites, use Admin → History & backups or import the chosen revision's app/content.json and publish. The original upload URLs require the same Sites storage. Media copies are included under media-backup for manual re-upload.

The project targets Sites with D1, R2 and Sites identity. Build with npm ci and npm run build. For a new deployment configure its own Sites project ID in .openai/hosting.json. Open /admin as owner while private before sharing. A GitHub push does not deploy this Worker to Vercel or update Sites.

## Automatic backup

The owner can configure PORTFOLIO_GITHUB_TOKEN in Sites environment secrets with a fine-grained GitHub token scoped to dsdipu/portfolioV2 and Contents read and write. Keep it out of chat and Git. Click Back up published site now once. Each subsequent dashboard publication attempts a fast-forward backup of the current code and published content to research-portfolio under academic-site. No force pushes or writes to main. Uploads stay in R2, so use Download GitHub ZIP for an offline media copy. The repository is public. Do not publish private content. The ChatGPT GitHub connection alone does not provide the deployed site with credentials.

The original Vercel site continues using its existing source. View legacy files at https://github.com/dsdipu/portfolioV2/tree/e18cd67a7de056a42fd59136194c076d1f48ee3f . To inspect the old code locally run git switch --detach e18cd67a7de056a42fd59136194c076d1f48ee3f. Return with git switch research-portfolio. For an older CMS revision, use History & backups in the admin dashboard or import the corresponding academic-site/app/content.json and publish. Do not use the local initial branch creation script if the branch has already been created remotely.
