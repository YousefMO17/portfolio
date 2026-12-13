# Deployment guide

The site deploys on the existing Vercel project that serves `youssefmu.vercel.app`.
`vercel.json` tells Vercel everything it needs:

- `buildCommand`: `node src/build.mjs` · `outputDirectory`: `dist` · `installCommand`: none
- clean URLs with trailing slashes, security headers, cache headers.

## Preview
Every pushed branch and pull request gets a preview URL from Vercel's Git integration. Check:
home, a case study, journey, credentials (open the viewer), contact form (send one test message),
CV download, light/dark theme, and a phone-sized window.

## Production
Merging the pull request into `main` deploys production. Alternatively, from a machine logged in to
Vercel: `vercel --prod`.

> **Project setting to check once:** if the Vercel project has a framework preset or an
> Output Directory override from the v2 days, `vercel.json` takes precedence for build and output,
> but confirm in *Project → Settings → Build & Development* that nothing overrides it.

## After deploying
1. Open https://youssefmu.vercel.app and hard-refresh.
2. Run `curl -sI https://youssefmu.vercel.app | grep -i content-security` to confirm headers.
3. Send one message through `/contact/` and confirm it arrives.
4. Share-preview check: paste the URL into LinkedIn's Post Inspector.
