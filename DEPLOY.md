# Publish to GitHub Pages (and install on your Android phone)

The ready-to-upload package is **`etcp-arena-site.zip`** (one level up, next to the app folder). It contains exactly the runtime files: index.html, app.js, data.js (all 620 questions), styles, icons, the service worker, and the manifest.

## Step by step

1. **Sign in** at github.com.
2. **New repository**: click the `+` (top right) > "New repository". Name it anything, e.g. `arena-rigging-study`. Leave it **Public** (required for free Pages). Click **Create repository**.
3. **Upload the files**: on the new repo page, click the link **"uploading an existing file"**. Extract the zip, then drag **all of its contents** (index.html, app.js, data.js, styles.css, tokens.css, sw.js, manifest.webmanifest, the 6 icon files, the data folder, .nojekyll, README.md) into the upload area. Click **Commit changes**.
4. **Turn on Pages**: repository **Settings** > **Pages** (left sidebar) > under "Build and deployment", set Source = **Deploy from a branch**, Branch = **main**, Folder = **/ (root)**. Click **Save**.
5. **Wait 1-2 minutes.** The site appears at:
   `https://pbcardosi.github.io/arena-rigging-study/`
6. **On your Android phone**: open that URL in Chrome. Sign in once to nothing — the app just loads. Then Chrome menu (three dots) > **Add to Home screen** > **Install**.

## That's it

- The shackle icon lands on your home screen, full-screen, no browser bars.
- After the first online load, the service worker serves everything offline: lessons, library, all 620 MCQs, the exam simulator, spaced repetition. Airplane mode is fine.
- Desktop browser usage keeps working exactly as it does today (open index.html — the app doesn't need the hosted copy).

## Progress on two devices

Desktop progress and phone progress are separate. Use the app menu > **Save backup** on one device, then **Open backup** on the other and choose **Combine**. Do it before you start studying on the phone, so your review schedule travels.

## Updating later

When app content is updated: upload just the changed files to the repo (same drag-and-drop). The browser picks up new versions on the next online load; offline copies refresh then too. If changes ever seem stuck after an online reload, I'll bump the cache version in sw.js and the browser updates itself.

## One-line alternative

Don't want a repo? Drag the folder onto **https://app.netlify.com/drop** — it publishes instantly with the same result, no git knowledge required.
