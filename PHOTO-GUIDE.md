# Replace the website photos

The active photos are in `public/assets/photos/`. Replace a file with your own JPG image using the same filename. The website will keep its frame and layout. Refresh the browser after replacing a file.

Export replacement photos with a maximum 1,600-pixel long edge, JPEG quality around 82, and the correct orientation applied. Keep their aspect ratio. The shipped photos are sized this way to reduce decoding memory in mobile browsers, including Messenger on iPhone. Keep camera originals outside `public/`; this checkout's pre-optimization copies are in the ignored `output/photo-originals/` directory.

Commit and push the replaced file to update the live site. Each production build adds a content version to image URLs, so browsers request the new photo instead of keeping the previous one in their cache. The filenames stay the same.

| Filename | Where it appears |
| --- | --- |
| `wedding-01.jpg` | Main invitation: upper-right photo (map 1), desktop and mobile |
| `wedding-02.jpg` | Main invitation: left photo (map 2), desktop and mobile |
| `wedding-03.jpg` | Main invitation: lower-right photo (map 3), desktop and mobile |
| `wedding-04.jpg` | Love Story: rectangular lace portrait (map 4), desktop and mobile |
| `wedding-05.jpg` | Love Story: oval portrait (map 5), desktop and mobile |
| `casual-01.jpg` | Mobile: top left. Desktop: first Polaroid |
| `casual-02.jpg` | Mobile: top right. Desktop: second Polaroid |
| `casual-03.jpg` | Mobile: bottom left. Desktop: third Polaroid |
| `casual-04.jpg` | Mobile: bottom right. Desktop: fourth Polaroid |
| `casual-05.jpg` | Desktop only: fifth Polaroid |

## Adjust a casual photo's crop

Edit `src/data/casual-photos.js`. Each row corresponds to one numbered photo and is shared by desktop and mobile:

- `position`: the horizontal and vertical focus, using CSS `object-position`. For example, `50% 22%` keeps the crop centered horizontally and shows more of the upper part of the image.
- `zoom`: enlarges the photo inside the opening. `1` fills the opening; `1.25` brings the couple closer.
- `imageRotation`: rotates the photograph inside its frame. The current JPGs use `0`; the browser handles their EXIF orientation automatically.
- `rotation`: tilts the entire paper frame on mobile.
- `x` and `y`: position the frame in the mobile collage. Leave these unchanged when just replacing photos.

Desktop frame positions are in `src/data/desktop-story-artwork.json`, measured from `Page 1.pdf`. The final Polaroid uses `casual-05.jpg`; its crop is in `desktopCasualPhotos` in `src/data/casual-photos.js`. Change a slot's `photoAsset` to another casual photo key to use a different image. The first four crop settings remain shared between desktop and mobile.

Wedding portrait crops are in `src/data/photo-crops.js`. Their `position` setting is shared by the desktop invitation, mobile invitation, and story portraits. Photos fill their openings without stretching; the original JPGs remain unchanged.

## Frames and other artwork

Shared frame files are in `public/assets/decorations/`:

| Filename | Purpose |
| --- | --- |
| `photo-frame-instant.webp` | Four casual photos |
| `photo-frame-paper.webp` | Main invitation photos |
| `photo-frame-lace.webp` | Love Story rectangular portrait |
| `photo-frame-oval.webp` | Love Story oval portrait |

Keep a replacement frame's transparent opening in the same position. To use a different photo format or filename, update `src/data/asset-manifest.json`.

The gallery renders individual photos and frames, rather than a screenshot of the collage.
