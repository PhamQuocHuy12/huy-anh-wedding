import json
import pdfplumber
from pypdf import PdfReader
from pathlib import Path
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parents[1]
out = root / 'tmp/pdfs'
out.mkdir(parents=True, exist_ok=True)
source = r'D:/Download/Copy of wedding-bich-phuoc.pdf'
doc = PdfReader(source)
plumber = pdfplumber.open(source)
inventory = []
seen = set()
for page_num, page in enumerate(doc.pages, 1):
    parsed = plumber.pages[page_num-1]
    infos = parsed.images
    print(f'Page {page_num}: {parsed.width}x{parsed.height}, {len(infos)} image placements, {len(page.extract_text())} text characters')
    for info in infos:
        inventory.append({'xref': info['stream'].objid, 'page': page_num, 'bbox': [info['x0'], info['top'], info['x1'], info['bottom']], 'width': info['srcsize'][0], 'height': info['srcsize'][1]})
    for embedded in page.images:
        xref = embedded.indirect_reference.idnum
        if xref in seen:
            continue
        seen.add(xref)
        embedded.image.save(out / f'asset-{xref}.png')
(out / 'inventory.json').write_text(json.dumps(inventory, indent=2))
files = sorted(out.glob('asset-*.png'), key=lambda p: int(p.stem.split('-')[1]))
sheet = Image.new('RGB', (1000, ((len(files)+5)//6)*160), '#e7e3da')
draw = ImageDraw.Draw(sheet)
for i, file in enumerate(files):
    image = Image.open(file).convert('RGBA')
    original = image.size
    image.thumbnail((154, 125))
    x, y = (i%6)*166, (i//6)*160
    sheet.paste(image, (x+(160-image.width)//2,y), image)
    draw.text((x+4,y+127), f'{file.stem} {original[0]}x{original[1]}', fill='#222')
sheet.save(out / 'asset-contact-sheet.jpg')
print(f'Extracted {len(files)} unique images')
