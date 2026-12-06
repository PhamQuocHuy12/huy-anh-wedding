# Quốc Huy & Đinh Ánh — Wedding invitation

A standalone **React + Vite** website with the desktop invitation and a mobile composition matching the latest Canva export, `Mobile Main Menu (3).pdf`. Includes local artwork, Vietnamese fonts, music, photo viewer, countdown, and RSVP preview.

Only the active route and its mobile or desktop layout mount at a time. Photos have a maximum 1,600-pixel long edge; offscreen HTML images load lazily, and the mobile SVG story collage mounts shortly before it enters view. Music and the RSVP draft stay in memory across page switches. See `PHOTO-GUIDE.md` for replacement-photo export settings.

The desktop Love Story gallery follows `Page 1.pdf`: a centered title, two formal portraits, and five Polaroids. Mobile keeps its four-photo collage. Story paragraphs and the subtitle have been removed from both views.

The **Quà mừng** menu item opens the separate `#gifts` page. The existing RSVP page remains separate. The gift page includes the groom's TPBank QR and the bride's BIDV QR, with bank names, account-holder names, account-number copying, and QR downloads. Bank details are in `src/data/gifts.js`; QR assets are registered in `src/data/asset-manifest.json`. Keep account numbers as strings to preserve leading zeros.

Both main invitation collages also include the clickable gold gift plate from the approved `Copy of wedding-bich-phuoc (2).pdf` reference. The gift page follows its olive paper, ivory frame, cherry blossoms, butterfly, and rose controls. The invitation's names, wedding date, personal photos, and RSVP form remain configured independently of the reference artwork.

Live website: [Quốc Huy & Đinh Ánh](https://PhamQuocHuy12.github.io/huy-anh-wedding/).

Repository: [PhamQuocHuy12/huy-anh-wedding](https://github.com/PhamQuocHuy12/huy-anh-wedding). Push changes to `main` to deploy updates automatically through GitHub Actions.

## Run locally

Use Node.js 24 LTS (minimum 22.12).

```sh
npm ci
npm run dev
```

Open the Local URL printed by Vite. To verify and preview the production build:

```sh
npm run check
npm run build
npm run preview
```

The build creates `dist/`. Open it through a web server, rather than double-clicking its HTML file.

## Publish on Vercel

Import `PhamQuocHuy12/huy-anh-wedding` into Vercel and use the project name `huy-anh-wedding`. Select the folder containing `package.json` as the root directory and Node.js 24.x. The included `vercel.json` selects Vite, installs dependencies with `npm ci`, checks assets and RSVP behavior, and builds the site into `dist/`.

The intended production address is `https://huy-anh-wedding.vercel.app`, subject to availability. Hash routes and relative assets already support this address. No environment variables are required for the frontend. Connecting the GitHub repository enables automatic deployments from `main`.

Before accepting RSVPs on the new domain, open the existing Google Apps Script project and set **Project Settings → Script properties → `RSVP_ALLOWED_ORIGINS`** to:

```text
https://phamquochuy12.github.io,https://huy-anh-wedding.vercel.app
```

Preserve any other origins you still use. This is a live backend property; editing the local Apps Script file does not change it. If Vercel assigns a different production domain, use that exact origin instead. Verify the published invitation, gifts page, music and RSVP receipt before sharing the link.

## Publish on GitHub Pages

1. Extract the ZIP and create a GitHub repository.
2. Put this folder's **contents** in the repository root. Include the hidden `.github/` folder and `package-lock.json`.
3. Commit and push to the `main` branch.
4. In GitHub, open **Settings → Pages → Build and deployment → Source**, and choose **GitHub Actions**.
5. Open the repository's **Actions** tab. The included deployment workflow installs dependencies, checks assets, builds Vite, and deploys `dist/`.
6. The completed deployment displays your Pages URL. Later pushes to `main` redeploy automatically. You can also run the workflow manually.

`vite.config.js` uses `base: './'` and the website uses hash routes such as `#invitation`, so it works under any repository name, including `https://USERNAME.github.io/REPOSITORY/`. You do not need to rename paths to match the repository. No API keys, server, Sites account, or environment variables are required.

If your repository's default branch has a different name, change `branches: [main]` in `.github/workflows/deploy.yml`.

## Update text, dates and links

Edit **`src/data/wedding.js`**:

| Field | Purpose |
| --- | --- |
| `groom`, `bride` | Full names on the ceremony page |
| `groomShort`, `brideShort` | Names on the cover and invitation |
| `date`, `time`, `timezoneOffset` | Wedding date, time and countdown target |
| `lunarDate` | Lunar date text, entered manually |
| `venue`, `address`, `mapUrl` | Location and map link |
| `brideLocation` | Separate bride's family venue, address and map link; no date or time is shown for this location |
| `rsvpScriptUrl` | Google Apps Script `/exec` URL that saves the existing form to a private Sheet |
| `rsvpUrl` | Optional external-form fallback |
| `photos` | Photo asset keys for the three Polaroids |
| `music`, `waxSeal` | Music and monogram asset keys |
| `copy` | Cover introduction, invitation wording and page headings |

The dress-code paragraph is in `src/data/original-copy.json`, imported by `wedding.js`. Header dates and the countdown derive from the configured wedding date. The lunar date is not converted automatically. If you change names, update the cover introduction and monogram image as appropriate. `index.html` contains fallback title/description text; React updates the displayed title from the config.

## Update photos and other assets

All site assets are local files under **`public/assets/`**, with descriptive lowercase names:

```text
public/assets/
  photos/
    wedding-01.jpg
    wedding-02.jpg
    wedding-03.jpg
    wedding-04.jpg
    wedding-05.jpg
    casual-01.jpg
    casual-02.jpg
    casual-03.jpg
    casual-04.jpg
    casual-05.jpg
  backgrounds/
    invitation-vintage-floral.webp
    cover-ivory-drapery.webp
    ...
  decorations/
    olive-envelope-front.webp
    ribbon-bow-frame.webp
    ornate-rsvp-oval-frame.webp
    huy-anh-wax-seal.png
    ...
  fonts/
  music/
    moi-duyen-vang.mp3
  favicon.svg
```

The quickest update is to replace a file with a new image using **the same filename**. Keep the same aspect ratio for decorative art and transparent PNG/WebP edges. Photos use their existing crop boxes and `object-fit: cover`.

See **[PHOTO-GUIDE.md](PHOTO-GUIDE.md)** for each numbered photo's location and crop settings. Casual photo crops are configured in `src/data/casual-photos.js`; wedding portrait crops are in `src/data/photo-crops.js`. Both are shared by desktop and mobile.

To use a different filename, update its entry in **`src/data/asset-manifest.json`**. Main invitation photo keys are selected in `wedding.js`. Some backgrounds and decorative frames are also referenced by CSS `url()`; update those CSS paths if you rename their files. Font files and font declarations live in `public/assets/fonts/` and `src/styles/base.css`.

See **`ASSETS.md`** for the full asset map. Run `npm run check` after changing asset paths.

## Edit layout

- `src/App.jsx`: routing, audio, navigation and photo dialog.
- `src/components/`: reusable React artwork, mobile collage, form, countdown and detail components.
- `src/data/artwork.json`: original desktop positions, sizes, crops, rotations and text styles, with semantic element names.
- `src/data/mobile-artwork.json`: the latest Canva mobile page's positions, sizes, crops, rotations and interactive areas.
- `scripts/canva-mobile-source.json`: the connector's structured source for the 1366 × 3425 mobile page.
- `scripts/build-mobile-artwork.mjs`: regenerates mobile artwork from the source without changing desktop artwork.
- `src/styles/mobile-collage.css`: mobile artboard scaling and framing.
- `src/components/StoryCollage.jsx`: a scalable collage assembled from separate embedded photos and frames, replacing the old 100 × 170 screenshot.
- `src/data/casual-photos.js`: casual photo selection, focus, orientation, and positions for the shared two-by-two gallery.
- `src/styles/desktop.css`: desktop layout.
- Other stylesheets preserve the existing invitation, form and typography rules.

The breakpoint is 900px. Mobile and desktop use separate geometry and share the asset manifest and wedding copy. Mobile photos are mapped to the matching Canva images with `photoAsset`; desktop photo selections remain in `wedding.js`. The mobile page keeps the PDF's full aspect ratio and background. No DOM cloning or legacy page script is required.

## RSVP behavior

The existing form can save responses into a private Google Sheet through the included Apps Script backend. Follow **[RSVP-SETUP.md](RSVP-SETUP.md)** to create the response sheet in your Google account, deploy the script, and set `rsvpScriptUrl`. Responses are acknowledged only after a successful write, and retries use a stable response ID to avoid duplicate rows. Until configured, the site clearly remains in preview mode and does not claim to have saved responses. The optional `rsvpUrl` setting retains the external-form fallback.

## Included material

This export contains only this invitation's source, named assets, font licenses, build configuration, lockfile and deployment workflow. Development dependencies and build output are excluded from the source ZIP. The existing pictures, decorative artwork and music are carried over from the supplied site. Open Font License texts are included beside the fonts.

Deployment references: [Vite on GitHub Pages](https://vite.dev/guide/static-deploy.html#github-pages), [Vite relative base paths](https://vite.dev/guide/build.html#relative-base).
