# Isaac Obiri — Personal Portfolio

Personal portfolio site for Isaac Obiri, data analyst and cloud engineer.

## Build

```
node build.js
```

No npm dependencies. Requires Node.js 18 or later.

## Cloudflare Pages

| Setting | Value |
|---|---|
| Build command | `node build.js` |
| Output directory | `.` (repo root) |
| Environment variable | `NODE_VERSION=18` |

Connect the GitHub repo `obiriisaac116-oss/obiriisaac116-oss.github.io` in the Cloudflare Pages dashboard and use the settings above.

## CMS

The admin panel is at `/admin/`. It uses Decap CMS with a GitHub OAuth backend. See [DEPLOY.md](DEPLOY.md) for the full setup instructions.
