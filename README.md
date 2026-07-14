# Design Explorer

A browser-based Design Explorer for sharing Pollination-style parametric design results with clients and collaborators.

The app is designed for a free hosted workflow:

1. A user creates a Google Drive folder.
2. The folder contains `data.csv` and all referenced images at the same level.
3. The folder is shared as **Anyone with the link can view**.
4. The user pastes that Drive folder link into the app.
5. The app creates a shareable Design Explorer URL that can be sent to others.

No project images are uploaded to this website. They stay in the publisher's Google Drive.

## Data format

The Google Drive folder should look like this:

```text
Project Folder/
  data.csv
  X_1_Y_1_Z_3.2.png
  X_2_Y_1_Z_3.2.png
  X_3_Y_1_Z_3.2.png
```

Example CSV:

```csv
in:X,in:Y,in:Z,out:Volume,out:Area,img:Perspective
1,1,3.2,25.6,59.2,X_1_Y_1_Z_3.2.png
2,1,3.2,51.2,92.8,X_2_Y_1_Z_3.2.png
```

- `in:` columns are input parameters.
- `out:` columns are output metrics.
- `img:` columns should contain image filenames that match files in the same Google Drive folder.

## Google Drive setup

The public app uses the Google Drive API to list public project folders and read `data.csv`.

Create a Google Drive API key and expose it to Vite as:

```text
VITE_GOOGLE_DRIVE_API_KEY=your_api_key_here
```

For local development, put it in `.env.local`.

For GitHub Pages, add it as a repository secret or variable named:

```text
VITE_GOOGLE_DRIVE_API_KEY
```

Recommended API key restrictions:

- Application restriction: HTTP referrers.
- Allow local development:
  - `http://localhost:5173/*`
  - `http://127.0.0.1:5173/*`
- Allow the GitHub Pages site, for example:
  - `https://YOUR_GITHUB_USERNAME.github.io/*`
- API restriction: Google Drive API only.

The API key is visible in the browser build, so it must be restricted. It does not give users access to private Drive files; it only lets the app call the Drive API for files/folders that are already public.

## Sharing projects

After a Drive folder loads successfully, click **Copy Link**.

The copied URL looks like:

```text
https://your-github-username.github.io/your-repo/?drive=GOOGLE_DRIVE_FOLDER_LINK&name=Project%20Name
```

Clients do not paste an API key and do not upload files. They just open the shared link.

## Security model

This is intentionally simple and free:

- Users publish from their own Google Drive.
- The website does not store images or CSV files.
- The website reads only the folder link the user provides.
- The Drive folder must be public for unauthenticated clients to view it.

Important tradeoff: anyone with the final Design Explorer link can view the project data and images. Do not use this public-folder workflow for confidential projects unless that is acceptable. A private/OAuth workflow can be added later, but it is more complex and not as frictionless for clients.

## Development

Install dependencies:

```bash
npm install
```

Run locally:

```bash
npm run dev
```

Build:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Deployment

This repo includes a GitHub Pages workflow at `.github/workflows/deploy-pages.yml`.

Once the repo is pushed to GitHub:

1. Add `VITE_GOOGLE_DRIVE_API_KEY` as a GitHub Actions secret or variable.
2. Enable GitHub Pages for GitHub Actions.
3. Run the **Deploy to GitHub Pages** workflow or push to `main`.

The resulting URL will be a free GitHub Pages URL.

## Legacy Apps Script helper

The `google-apps-script/` folder is kept as an older fallback approach. The main app flow no longer requires Apps Script, and public users should not use a helper that runs from someone else's Google account.
