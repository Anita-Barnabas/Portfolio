# Anita Barnabas | Customer Service Portfolio

A static, single-page portfolio (HTML, CSS and JavaScript only). No build step and no framework, so it is ready for GitHub Pages.

## Folder structure

```
index.html                 The whole site
css/style.css              Design system, layouts, responsive rules
js/main.js                 Slider, tabs, method stepper, lightbox, reveals, copy email
assets/img/                Portrait, certificate
assets/img/work/           Client and help desk screenshots (client name redacted in the SOP)
assets/docs/pages/         Every page of the 8 support guides as images (61 pages).
                           Visitors read them in an on-page viewer; the PDFs are not published.
assets/icons/              Tool logos
.nojekyll                  Tells GitHub Pages to serve files as they are
```

The `.claude` folder is only used to preview the site inside the Claude app. You don't need to upload it.

## Publish on GitHub Pages

1. Sign in at github.com and click **New repository**.
   - For the address `https://USERNAME.github.io/`, name the repository `USERNAME.github.io`.
   - For a project address such as `https://USERNAME.github.io/anita-portfolio/`, use any name, for example `anita-portfolio`.
2. Make the repository **Public** and click **Create repository**.
3. Click **uploading an existing file**. Drag in everything in this folder (`index.html`, `README.md`, `.nojekyll` and the `css`, `js` and `assets` folders), keeping the folders as they are. Click **Commit changes**.
   - Hidden files such as `.nojekyll` may not show in your file browser. If you can't see it, the site still works without it.
4. Open **Settings → Pages**. Under **Build and deployment**, set **Source** to *Deploy from a branch*, choose the **main** branch and the **/ (root)** folder, then click **Save**.
5. Wait one or two minutes and refresh the page. GitHub shows the live address at the top of the Pages settings.

To update the site later, upload the changed files to the same repository. GitHub Pages republishes automatically.

## Preview on your computer

Open `index.html` directly in a browser, or run a small local server from this folder:

```
python -m http.server 8000
```

Then visit http://localhost:8000.

## Editing notes

- **Colours** are defined once at the top of `css/style.css`: Ivory `#FAF6EF`, Sand `#EADFCC`, Ink `#121110`, Gold `#B8913F`, Merlot `#6B1A2A`.
- **Fonts** (Playfair Display, Montserrat and Mrs Saint Delafield) load from Google Fonts in the `<head>` of `index.html`.
- **Complaint-method steps** are written in `js/main.js` in the `steps` list.
- **Northstar dashboard figures** are quoted exactly as they appear on the client's dashboard screenshots. Update them only if new screenshots are supplied.
