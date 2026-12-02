# Asset guide

The manifest in `src/data/asset-manifest.json` is the runtime source of truth. Paths below are relative to `public/`.

For photo replacement, start with [PHOTO-GUIDE.md](PHOTO-GUIDE.md). Active photographs use the generic filenames `wedding-01.jpg` through `wedding-04.jpg` and `casual-01.jpg` through `casual-04.jpg`.

The desktop gallery also uses `cupid-kitten.webp` and `kiss-sticker.webp`, extracted with transparency from `Page 1.pdf`, plus the original `bunny-heart-sticker.webp` decoration. The mobile gallery is unchanged.

## Source and quality

The five-page Canva PDF preserved 89 separate embedded image objects. They are archived without artificial enlargement in `output/canva-embedded-assets.zip`. This archive contains images, not a complete editable Canva design, fonts, or audio.

Eight existing image files had larger matching versions in the PDF. Existing files were retained whenever the PDF version was smaller. `src/data/asset-resolution-report.json` records the comparison. The double-heart line was recovered as scalable SVG paths from the PDF. Other line art retains the existing files where PDF conversion changed its appearance. The 100 × 170 story screenshot is retained for reference; the website now renders `StoryCollage.jsx` using eight separate PDF photo/frame assets.

The current mobile composition follows the latest `Mobile Main Menu (3).pdf` (1366 × 3425 design pixels), read back through the Canva connector. It preserves the full page framing and background, uses the matching three photos and bunny-pair sticker, and derives displayed names and dates from `wedding.js`.

## Generated restoration

The built-in ImageGen tool restored the small cupid rabbit for the story collage. The generated file is `assets/decorations/bunny-heart-sticker-hd.png`, 1254 × 1254 RGBA with transparency. It is an AI reconstruction, rather than recovered original detail. The mobile ceremony card uses the original bunny pair from the PDF.

Prompt used:

> Use case: precise-object-edit. Edit target: attached small transparent watercolor cupid rabbit sticker for a wedding invitation. Upscale and carefully restore this EXACT illustration into a sharp high-resolution 1024x1024 transparent PNG, keeping original proportions, pose, silhouette, warm brown-and-cream fur patches, pink cheeks, tiny pink heart on belly, rose-pink angel wings at left, seated paws, curved brown bow at right, and one horizontal arrow pointing right with pink heart tip. Preserve placement and the complete character within the square, with only a small transparent margin. Match the gentle vintage watercolor handpainted style and source palette. Change only pixel resolution and clarity; no reinterpretation, no new objects, no text, no background, no watermark.

## Runtime asset map

| Runtime key | File |
| --- | --- |
| `blossomSpray` | `assets/decorations/blossom-spray.webp` |
| `botanicalBranch` | `assets/decorations/botanical-branch.webp` |
| `bunnyHeartSticker` | `assets/decorations/bunny-heart-sticker-hd.png` |
| `burgundyCallaLily` | `assets/decorations/burgundy-calla-lily.webp` |
| `ceremonyBunnyPair` | `assets/decorations/ceremony-bunny-pair.webp` |
| `cormorantGaramondItalicVariable` | `assets/fonts/cormorant-garamond-italic-variable.ttf` |
| `cormorantGaramondVariable` | `assets/fonts/cormorant-garamond-variable.ttf` |
| `countdownPinkBunnies` | `assets/backgrounds/countdown-pink-bunnies.webp` |
| `weddingPhoto1` | `assets/photos/wedding-01.jpg` |
| `weddingPhoto2` | `assets/photos/wedding-02.jpg` |
| `weddingPhoto3` | `assets/photos/wedding-03.jpg` |
| `coverIvoryDrapery` | `assets/backgrounds/cover-ivory-drapery.webp` |
| `creamScheduleFrame` | `assets/decorations/cream-schedule-frame.webp` |
| `dresscodeBotanicalPaper` | `assets/backgrounds/dresscode-botanical-paper.webp` |
| `envelopeFloralInsert` | `assets/decorations/envelope-floral-insert.webp` |
| `favicon` | `assets/favicon.svg` |
| `greatVibesRegular` | `assets/fonts/great-vibes-regular.ttf` |
| `handDrawnDoubleHearts` | `assets/decorations/hand-drawn-double-hearts.svg` |
| `handDrawnHeartLine` | `assets/decorations/hand-drawn-heart-line.webp` |
| `hangingOrchidSprig` | `assets/decorations/hanging-orchid-sprig.webp` |
| `happilyEverAfterBunnies` | `assets/decorations/happily-ever-after-bunnies.webp` |
| `huyAnhWaxSeal` | `assets/decorations/huy-anh-wax-seal.png` |
| `invitationVintageFloral` | `assets/backgrounds/invitation-vintage-floral.webp` |
| `iridescentBubble` | `assets/decorations/iridescent-bubble.webp` |
| `ivoryRsvpFormFrame` | `assets/decorations/ivory-rsvp-form-frame.webp` |
| `lacePhotoFrame` | `assets/decorations/lace-photo-frame.webp` |
| `collageReference` | `assets/reference/collage-preview.webp` |
| `mobileFloralBackground` | `assets/backgrounds/mobile-floral-background.png` |
| `mobileOliveEnvelope` | `assets/decorations/mobile-olive-envelope.webp` |
| `oliveEnvelopeClosed` | `assets/decorations/olive-envelope-closed.webp` |
| `oliveEnvelopeFront` | `assets/decorations/olive-envelope-front.webp` |
| `oliveEnvelopeOpenBack` | `assets/decorations/olive-envelope-open-back.webp` |
| `oliveOrnateOvalFrame` | `assets/decorations/olive-ornate-oval-frame.webp` |
| `ornateRsvpOvalFrame` | `assets/decorations/ornate-rsvp-oval-frame.webp` |
| `pinkButterfly` | `assets/decorations/pink-butterfly.webp` |
| `pinkCeremonyCard` | `assets/decorations/pink-ceremony-card.webp` |
| `pinkFlowerCluster` | `assets/decorations/pink-flower-cluster.webp` |
| `pinkFlowerLarge` | `assets/decorations/pink-flower-large.webp` |
| `pinkInvitationOval` | `assets/decorations/pink-invitation-oval.webp` |
| `pinkLily` | `assets/decorations/pink-lily.webp` |
| `paperPhotoFrame` | `assets/decorations/photo-frame-paper.webp` |
| `ribbonBowFrame` | `assets/decorations/ribbon-bow-frame.webp` |
| `rsvpIvoryPaper` | `assets/backgrounds/rsvp-ivory-paper.webp` |
| `storyBlushPaper` | `assets/backgrounds/story-blush-paper.webp` |
| `casualPhoto3` | `assets/photos/casual-03.jpg` |
| `casualPhoto2` | `assets/photos/casual-02.jpg` |
| `casualPhoto4` | `assets/photos/casual-04.jpg` |
| `casualPhoto1` | `assets/photos/casual-01.jpg` |
| `weddingPhoto4` | `assets/photos/wedding-04.jpg` |
| `instantPhotoFrame` | `assets/decorations/photo-frame-instant.webp` |
| `lacePortraitFrame` | `assets/decorations/photo-frame-lace.webp` |
| `ovalPortraitFrame` | `assets/decorations/photo-frame-oval.webp` |
| `vinylRecord` | `assets/decorations/vinyl-record.webp` |
| `vowsBookletsLineArt` | `assets/decorations/vows-booklets-line-art.webp` |
| `weddingBackgroundMusic` | `assets/music/wedding-background-music.mp3` |
| `weddingBunniesLineArt` | `assets/decorations/wedding-bunnies-line-art.webp` |
| `welcomeSignLineArt` | `assets/decorations/welcome-sign-line-art.webp` |

## Fonts

Great Vibes and Cormorant Garamond license texts remain beside the bundled font files.
