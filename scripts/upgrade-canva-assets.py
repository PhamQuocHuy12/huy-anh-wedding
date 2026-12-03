"""Use losslessly extracted PDF artwork only when it improves the existing resolution."""
from pathlib import Path
from PIL import Image
import json, zipfile

root = Path(__file__).resolve().parents[1]
source = root / 'tmp/pdfs'
manifest = json.loads((root / 'src/data/asset-manifest.json').read_text())
candidates = {
    'coverIvoryDrapery': 212, 'invitationVintageFloral': 220,
    'storyBlushPaper': 291, 'dresscodeBotanicalPaper': 306,
    'countdownPinkBunnies': 310, 'rsvpIvoryPaper': 332,
    'oliveEnvelopeClosed': 213, 'oliveEnvelopeOpenBack': 492,
    'envelopeFloralInsert': 746, 'hangingOrchidSprig': 222,
    'pinkInvitationOval': 497, 'oliveOrnateOvalFrame': 224,
    'pinkFlowerLarge': 225, 'pinkFlowerCluster': 226,
    'iridescentBubble': 227, 'oliveEnvelopeFront': 504,
    'vinylRecord': 508, 'pinkLily': 512,
    'pinkCeremonyCard': 519, 'ribbonBowFrame': 520,
    'bunnyHeartSticker': 301, 'paperPhotoFrame': 237,
    'ornateRsvpOvalFrame': 240, 'blossomSpray': 242,
    'botanicalBranch': 243, 'pinkButterfly': 244,
    'happilyEverAfterBunnies': 307, 'creamScheduleFrame': 318,
    'weddingBunniesLineArt': 324, 'ivoryRsvpFormFrame': 333,
    'burgundyCallaLily': 215, 'lacePhotoFrame': 698,
    'weddingPhoto3': 620, 'weddingPhoto2': 617,
    'weddingPhoto1': 596,
}
report = []
for key, xref in candidates.items():
    if key not in manifest:
        continue
    target = root / 'public' / manifest[key]
    original = source / 'before' / target.name
    current = Image.open(original if original.exists() else target)
    replacement = Image.open(source / f'asset-{xref}.png')
    before, after = current.size, replacement.size
    # A larger area alone must not hide a reduction along either axis.
    improved = after[0] >= before[0] and after[1] >= before[1] and after != before
    if improved:
        replacement.save(target, 'WEBP', lossless=True, method=6)
    elif original.exists():
        target.write_bytes(original.read_bytes())
    report.append({'asset': key, 'file': manifest[key], 'pdfObject': xref,
                   'previous': before, 'embedded': after,
                   'status': 'upgraded' if improved else 'kept-existing'})
    print(f'{key}: {before} -> {after}: {report[-1]["status"]}')
output = root / 'output'
output.mkdir(exist_ok=True)
(source / 'asset-resolution-report.json').write_text(json.dumps(report, indent=2)+'\n')
with zipfile.ZipFile(output / 'canva-embedded-assets.zip', 'w', zipfile.ZIP_DEFLATED) as archive:
    for file in source.glob('asset-*.png'):
        archive.write(file, file.name)
    archive.write(source / 'inventory.json', 'inventory.json')
print(f'Upgraded {sum(r["status"] == "upgraded" for r in report)} of {len(report)} checked website assets.')
