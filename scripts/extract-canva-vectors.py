"""Recover the PDF's vector icon paths without rasterizing or redrawing them."""
from pathlib import Path
import json, math, logging
import pdfplumber

logging.getLogger('pdfminer').setLevel(logging.ERROR)
root=Path(__file__).resolve().parents[1]
source=json.loads((root/'scripts/canva-source.json').read_text(encoding='utf-8'))
def flatten(elements):
    return [node for e in elements for node in (flatten(e['children']) if 'children' in e else [e])]
elements=flatten(source['pages'][3]['pages'][3]['elements'])
targets={
    'handDrawnDoubleHearts':('MAGcD2y9tiE','hand-drawn-double-hearts'),
}
manifest_path=root/'src/data/asset-manifest.json'
manifest=json.loads(manifest_path.read_text())
with pdfplumber.open('D:/Download/Copy of wedding-bich-phuoc.pdf') as pdf:
    page=pdf.pages[3]
    for key,(media_id,name) in targets.items():
        e=next(e for e in elements if e.get('fill',{}).get('media',{}).get('mediaId')==media_id)
        w,h=e['width'],e['height']; cx,cy=e['left']+w/2,e['top']+h/2
        angle=math.radians(e['rotation']); co,si=math.cos(angle),math.sin(angle)
        halfx=(abs(w*co)+abs(h*si))/2; halfy=(abs(w*si)+abs(h*co))/2
        bounds=[(cx-halfx)*.75,(cy-halfy+2015)*.75,(cx+halfx)*.75,(cy+halfy+2015)*.75]
        hexcolor=next(iter(e['fill']['media']['recoloring'].values()))
        rgb=tuple(int(hexcolor[i:i+2],16)/255 for i in [1,3,5])
        def point(p):
            x,y=p[0]/.75-cx,p[1]/.75-2015-cy
            # Reverse the Canva rotation; the web artboard applies it once.
            x,y=x*co+y*si,-x*si+y*co
            if e['fill'].get('flipX'): x=-x
            if e['fill'].get('flipY'): y=-y
            return f'{x+w/2:.5f},{y+h/2:.5f}'
        paths=[]
        for curve in page.curves:
            if curve['x0']<bounds[0]-.3 or curve['top']<bounds[1]-.3 or curve['x1']>bounds[2]+.3 or curve['bottom']>bounds[3]+.3: continue
            color=curve.get('non_stroking_color') if curve['fill'] else curve.get('stroking_color')
            if not isinstance(color,(list,tuple)) or len(color)!=3 or max(abs(a-b) for a,b in zip(color,rgb))>.015: continue
            commands=[]
            for segment in curve['path']:
                op=segment[0].upper()
                if op=='H': op='Z'
                commands.append(op+' '.join(point(p) for p in segment[1:]))
            fill=hexcolor if curve['fill'] else 'none'
            stroke=hexcolor if curve['stroke'] else 'none'
            rule='evenodd' if curve.get('evenodd') else 'nonzero'
            paths.append(f'<path d="{" ".join(commands)}" fill="{fill}" stroke="{stroke}" stroke-width="{curve["linewidth"]/.75:.5f}" fill-rule="{rule}"/>')
        if not paths: raise RuntimeError(f'No vector paths recovered for {key}')
        relative=f'assets/decorations/{name}.svg'
        (root/'public'/relative).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.5f} {h:.5f}">'+''.join(paths)+'</svg>\n')
        manifest[key]=relative
        print(f'{key}: recovered {len(paths)} vector paths')
manifest_path.write_text(json.dumps(manifest,indent=2)+'\n')
