# JVChantete Personnel Assessment System
### Mobile PWA — GitHub Pages Deployment

---

## DEPLOYMENT STEPS (10 minutes, no coding)

### Step 1: Create the GitHub Repository

1. Go to **https://github.com/new**
2. Repository name: **`jvc-assessment`**  (this name must match exactly)
3. Set to **Public** (required for free GitHub Pages) or **Private** (needs GitHub Pro)
4. Do NOT initialise with README (we have our own)
5. Click **Create repository**

### Step 2: Upload Files

**Option A — Upload via browser (easiest):**
1. On your new empty repo page, click **"uploading an existing file"**
2. Unzip the downloaded file on your computer
3. Drag the ENTIRE contents of the `jvc-github-deploy` folder into the upload area:
   - `.github/` folder (contains the auto-deploy workflow)
   - `public/` folder (icons)
   - `src/` folder (app code)
   - `index.html`
   - `package.json`
   - `vite.config.js`
   - `.gitignore`
4. Commit message: "Initial deployment"
5. Click **Commit changes**

**Option B — Upload via terminal (if you have Git installed):**
```bash
cd jvc-github-deploy
git init
git add .
git commit -m "Initial deployment"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/jvc-assessment.git
git push -u origin main
```

### Step 3: Enable GitHub Pages

1. Go to your repo → **Settings** → **Pages** (left sidebar)
2. Under "Build and deployment":
   - Source: **GitHub Actions**
3. That's it — the workflow file we included will handle the rest

### Step 4: Wait for Deployment

1. Go to the **Actions** tab in your repo
2. You'll see a workflow running called "Deploy to GitHub Pages"
3. Wait 2-3 minutes for it to complete (green tick)
4. Your app is now live at:

```
https://YOUR_USERNAME.github.io/jvc-assessment/
```

### Step 5: Share with Your Team

Send this URL to your supervisors and PICs via WhatsApp. 
When they open it on their phone:

**Android:** Chrome shows "Add to Home Screen" banner → tap Install
**iPhone:** Tap Share → "Add to Home Screen" → Add

The JVC icon appears on their phone. It opens as a standalone app.

---

## IMPORTANT: Repository Name

The repository MUST be named **`jvc-assessment`** because the app's 
base path is configured to `/jvc-assessment/`. If you use a different 
repo name, you need to update these files:

- `vite.config.js` → change `base: '/jvc-assessment/'` to match
- `vite.config.js` → change `start_url` and `scope` in manifest to match

---

## Updating the App

To update the app after deployment:
1. Edit the files in your GitHub repo (browser or Git)
2. Commit the changes
3. GitHub Actions automatically rebuilds and redeploys (2-3 min)
4. Users get the update next time they open the app (service worker auto-updates)

---

## Project Structure

```
jvc-github-deploy/
├── .github/
│   └── workflows/
│       └── deploy.yml        ← Auto-deploy workflow (builds & publishes)
├── public/
│   ├── favicon.ico           ← Browser tab icon
│   ├── icon-192.png          ← PWA home screen icon
│   └── icon-512.png          ← PWA splash screen icon
├── src/
│   ├── main.jsx              ← React entry point
│   └── App.jsx               ← Full application code
├── .gitignore                ← Excludes node_modules from repo
├── index.html                ← HTML shell (mobile viewport)
├── package.json              ← Dependencies
├── vite.config.js            ← Build config + PWA + GitHub Pages base path
└── README.md                 ← This file
```

---

## Features

- 4 user roles: Supervisor, Committee, HR, Employee
- Digital signature capture (finger/stylus)
- Offline-first (works without internet after first load)
- CSV register export (Appendix B for SAGE 300)
- Position-specific templates
- Live score calculation with bonus group classification
- Automatic disqualification rules (H&S, AWOL)
- JVC branded throughout (blue, gold, green)

---

## Privacy & Data

All data is stored ONLY on the user's device (browser localStorage).
GitHub Pages serves static files only — no data is ever sent to any server.
Employee assessment data never leaves the phone.

---

Prepared: March 2026 | JVChantete Earthworks Limited | Kansanshi Operations
