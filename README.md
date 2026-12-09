# phrenology.app

**phrenology.app** is a self-contained, 100% static web application built as an interactive design fiction artifact. It poses deadpan as a Silicon Valley spatial-biometrics startup before unveiling how 19th-century pseudoscience is repeatedly rebuilt atop modern technological waves, alongside global AI regulations and philosophical questions.

## Local Development

```bash
npm install
npm run dev
```

## Unit Tests

```bash
npx tsx --test src/engine/treatiseEngine.test.ts src/engine/scrollChoreography.test.ts
```

## Deploying to GitHub Pages + GoDaddy Custom Domain (`phrenology.app`)

### 1. GitHub Repository Settings
1. Push all files in this repository (including the hidden `.github/workflows/deploy.yml` folder and `public/CNAME`) to your GitHub repository (`main` or `master` branch).
2. In your GitHub repo, open **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions** (do *not* leave it on "Deploy from a branch").
4. Check the **Actions** tab to confirm **Deploy static site to GitHub Pages** turns green.

### 2. GoDaddy DNS Records
In GoDaddy, open **Domain Portfolio → phrenology.app → DNS → DNS Records**:
1. Remove any default GoDaddy `A` record (`@` → `Parked` or forwarding IP).
2. Add **four `A` records** pointing `@` to GitHub Pages:
   - Type `A` · Name `@` · Value `185.199.108.153` · TTL `1 Hour`
   - Type `A` · Name `@` · Value `185.199.109.153` · TTL `1 Hour`
   - Type `A` · Name `@` · Value `185.199.110.153` · TTL `1 Hour`
   - Type `A` · Name `@` · Value `185.199.111.153` · TTL `1 Hour`
3. Add **one `CNAME` record** for `www`:
   - Type `CNAME` · Name `www` · Value `<your-github-username>.github.io` · TTL `1 Hour`

### 3. Enable HTTPS on GitHub Pages
1. Back in GitHub **Settings → Pages → Custom domain**, enter `phrenology.app` and click **Save** (`public/CNAME` already keeps this domain attached across deploys; edit `public/CNAME` if your domain spelling differs).
2. Once DNS propagation finishes (usually 5–30 minutes), check **Enforce HTTPS** (required for browser webcam access via `navigator.mediaDevices.getUserMedia`).
