# Rollback guide

## Fastest: Vercel instant rollback (no rebuild)
Vercel dashboard → the project → **Deployments** → find the last good production deployment →
**⋯ → Promote to Production** (or *Instant Rollback*). CLI: `vercel rollback <deployment-url>`.

## Through Git
```bash
git revert -m 1 <merge-commit-sha>   # undo the v3 merge on main
git push origin main                  # Vercel redeploys the previous site
```
The v2 site's last commit before the redesign is `35e3ea5` ("EmailJS forms working"). Its files are
also preserved under `legacy-v2/`. To serve them again without Git history, move them back to the repo
root and delete `vercel.json`'s build settings.

## If only the contact form breaks
EmailJS keys live in `public/js/site.js`; the CSP allows only `https://api.emailjs.com` for
`connect-src`. Fix and redeploy; the rest of the site is unaffected.
