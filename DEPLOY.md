# Deployment guide

## 1. Deploy the OAuth proxy to Render.com

The CMS needs an OAuth proxy so GitHub can authenticate users without Netlify Identity.

1. Fork or clone https://github.com/vencax/netlify-cms-github-oauth-provider
2. Create a new **Web Service** on Render.com pointing at that repo.
3. Set these environment variables in the Render dashboard:
   - `GITHUB_CLIENT_ID` — from your GitHub OAuth App (see section 2 below)
   - `GITHUB_CLIENT_SECRET` — from your GitHub OAuth App
   - `ORIGINS` — `https://isaacobiri.pages.dev`
4. After deployment, the service URL will be something like `https://isaac-cms-oauth.onrender.com`.
5. If Render assigns a different URL, update `base_url` in `admin/config.yml` to match.

## 2. Create a GitHub OAuth App

1. Go to GitHub → Settings → Developer settings → OAuth Apps → New OAuth App.
2. Fill in:
   - **Application name**: Isaac Portfolio CMS (or anything you like)
   - **Homepage URL**: `https://isaacobiri.pages.dev`
   - **Authorization callback URL**: `https://isaac-cms-oauth.onrender.com/callback`
3. Click **Register application**.
4. Copy the **Client ID** and generate a **Client Secret**.
5. Set both as environment variables on the Render service (see section 1 above).

## 3. Deploy to Cloudflare Pages

1. Log in to the Cloudflare dashboard and go to **Pages**.
2. Click **Connect to Git** and select the repo `obiriisaac116-oss/obiriisaac116-oss.github.io`.
3. Use these build settings:
   - **Build command**: `node build.js`
   - **Output directory**: `.` (the repo root)
   - **Environment variable**: `NODE_VERSION` = `18`
4. Click **Save and Deploy**.

Your site will be live at `https://isaacobiri.pages.dev` (or your custom domain if configured).

## 4. Verify CMS login

1. Visit `https://isaacobiri.pages.dev/admin/`
2. Click **Login with GitHub**.
3. GitHub will redirect to the OAuth proxy, then back to the CMS.
4. If the redirect fails, check that `base_url` in `admin/config.yml` matches the Render service URL exactly.
