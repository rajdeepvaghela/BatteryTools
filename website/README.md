# BatteryTools website

Static marketing site for BatteryTools. No build step, no dependencies.

## Structure

```
website/
├── index.html          # all page content
├── css/styles.css      # design system, layout, responsive rules
├── js/main.js          # nav, tabs, lightbox, reveal, GitHub release lookup
└── assets/
    ├── icon.png
    └── screenshots/    # phone.jpg, wearos.png, widget.png
```

## Preview locally

```bash
cd website
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## How downloads work

Both download buttons point at `/releases/latest/download/<asset-name>`, so they
always serve the newest GitHub release. On page load, `js/main.js` also queries the
GitHub Releases API to refresh the version label and show the real APK sizes. If the
API call fails (offline or rate limited), the static links keep working.

Asset names expected by the release workflow:

- `app-release.apk`
- `wearable-release.apk`

## Deploy

The folder is plain static files. Publish it with GitHub Pages, Netlify, Vercel or
any static host.

### GitHub Pages (manual)

`.github/workflows/deploy-website.yml` deploys the `website` folder to GitHub Pages.
It runs only when triggered manually:

1. In the repository, open **Settings → Pages** and set **Source** to
   **GitHub Actions**.
2. Open the **Actions** tab, select **Deploy website to GitHub Pages**, then choose
   **Run workflow**.

The workflow uploads `website/` as the Pages artifact and publishes it. The site is
served from `https://<owner>.github.io/BatteryTools/`. All asset paths are relative,
so the project subpath works without changes.
