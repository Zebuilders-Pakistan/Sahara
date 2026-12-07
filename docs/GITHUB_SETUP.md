# Leader setup checklist (Eman)

1. Create the repository in the organisation: `Zebuilders-Pakistan/sahaara` (public, no template).
2. Push this project:
   ```bash
   git init -b main && git add . && git commit -m "Initial SAHAARA base"
   git remote add origin https://github.com/Zebuilders-Pakistan/sahaara.git
   git push -u origin main
   ```
3. Add the licence: GitHub → Add file → Create new file → name `LICENSE` → "Choose a license template" → GPLv3.
4. Give members access: Settings → Collaborators and teams → add the organisation members with **Write** access (or create a team "builders").
5. Protect `main`: Settings → Branches → Add rule for `main` → require a pull request, require 1 approval, require the CI check to pass, require review from Code Owners.
6. Create the issues (needs the GitHub CLI, `gh auth login` first):
   ```bash
   bash scripts/create-issues.sh
   ```
   Change the repo name or assignees at the top of that file if needed.
7. Neon: create the project, copy the connection string, run `npm run db:migrate`.
8. Vercel: import the repo, add `DATABASE_URL` and `JWT_SECRET`, deploy. Every pull request now gets a preview link.
9. Share the Vercel preview link with testers early.
