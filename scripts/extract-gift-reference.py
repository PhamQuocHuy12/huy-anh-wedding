"""Recover the gift-menu artwork and placement from the approved PDF."""
from pathlib import Path
import json
from pypdf import PdfReader, PdfWriter
from pypdf.generic import ContentStream, DecodedStreamObject, NameObject
import pypdfium2 as pdfium

root = Path(__file__).resolve().parents[1]
out = root / 'tmp/pdfs/gift-reference'
out.mkdir(parents=True, exist_ok=True)
source = Path('D:/Download/Copy of wedding-bich-phuoc (2).pdf')
reader = PdfReader(source)

def multiply(m, n):
    a,b,c,d,e,f = m
    g,h,i,j,k,l = n
    return (a*g+c*h,b*g+d*h,a*i+c*j,b*i+d*j,a*k+c*l+e,b*k+d*l+f)

def placed_images(stream, resources, matrix=(1,0,0,1,0,0)):
    stack = []
    for args,op in ContentStream(stream, reader).operations:
        if op == b'q':
            stack.append(matrix)
        elif op == b'Q':
            matrix = stack.pop()
        elif op == b'cm':
            matrix = multiply(matrix, tuple(float(v) for v in args))
        elif op == b'Do':
            reference = resources['/XObject'][args[0]]
            item = reference.get_object()
            if item['/Subtype'] == '/Image':
                yield {'xref': item.indirect_reference.idnum, 'matrix': matrix}
            elif item['/Subtype'] == '/Form':
                nested = multiply(matrix, tuple(float(v) for v in item.get('/Matrix', [1,0,0,1,0,0])))
                yield from placed_images(item, item.get('/Resources', resources), nested)

placements = {}
for number, plate_xref, frame_xref, name in [(2,299,283,'desktop'), (3,332,710,'mobile')]:
    original = reader.pages[number-1]
    images = list(placed_images(original.get_contents(), original['/Resources']))
    page_height = float(original.mediabox.height)
    frames = []
    for item in images:
        if item['xref'] != frame_xref:
            continue
        a,b,c,d,e,f = item['matrix']
        # PDF images start at their lower-left corner; web images start at top-left.
        frames.append([a/.75,-b/.75,-c/.75,d/.75,(e+c)/.75,(page_height-f-d)/.75])

    form_name = next(args[0] for args,op in original.get_contents().operations if op == b'Do')
    form = original['/Resources']['/XObject'][form_name].get_object()
    operations = ContentStream(form, reader).operations
    stack = []
    start = None
    for i,(args,op) in enumerate(operations):
        if op == b'q':
            stack.append(i)
        elif op == b'Q':
            stack.pop()
        elif op == b'Do' and form['/Resources']['/XObject'][args[0]].get_object().indirect_reference.idnum == plate_xref:
            start = stack[0]
            break
    if start is None:
        raise RuntimeError(f'Gift plate missing on page {number}')
    depth = 0
    plate_end = None
    for i in range(start, len(operations)):
        op = operations[i][1]
        depth += int(op == b'q') - int(op == b'Q')
        if depth == 0:
            plate_end = i + 1
            break

    writer = PdfWriter()
    page = writer.add_page(original)
    cloned_form = page['/Resources']['/XObject'][form_name].get_object()
    selected = ContentStream(None, writer)
    selected.operations = [operations[0]] + operations[start:plate_end]
    isolated = DecodedStreamObject()
    for key,value in cloned_form.items():
        if key not in ['/Length','/Filter','/DecodeParms']:
            isolated[key] = value
    isolated.set_data(selected.get_data())
    page['/Resources']['/XObject'][form_name] = writer._add_object(isolated)
    pdf_path = out / f'gift-menu-{name}.pdf'
    with pdf_path.open('wb') as handle:
        writer.write(handle)

    scale = 3
    document = pdfium.PdfDocument(str(pdf_path))
    plate_image = document[0].render(scale=scale, fill_color=(0,0,0,0)).to_pil().convert('RGBA')
    bounds = plate_image.getchannel('A').getbbox()
    document.close()
    selected.operations = [operations[0]] + operations[start:]
    isolated.set_data(selected.get_data())
    with pdf_path.open('wb') as handle:
        writer.write(handle)
    document = pdfium.PdfDocument(str(pdf_path))
    image = document[0].render(scale=scale, fill_color=(0,0,0,0)).to_pil().convert('RGBA')
    cropped = image.crop(bounds)
    asset_name = f'gift-menu-{name}.webp'
    cropped.save(root/'public/assets/decorations'/asset_name, quality=95, method=6)
    cropped.save(out/f'gift-menu-{name}.png')
    placements[name] = {
        'left': bounds[0]/scale/.75, 'top': bounds[1]/scale/.75,
        'width': cropped.width/scale/.75, 'height': cropped.height/scale/.75,
        'frames': frames,
    }
    print(name, json.dumps(placements[name]))

    document.close()

for xref,filename in [(413,'gift-cherry-blossoms.webp'),(414,'gift-pink-butterfly.webp')]:
    image = next(item.image for item in reader.pages[6].images if item.indirect_reference.idnum == xref)
    image.save(root/'public/assets/decorations'/filename, lossless=True, method=6)

(out/'placements.json').write_text(json.dumps(placements,indent=2),encoding='utf-8')
