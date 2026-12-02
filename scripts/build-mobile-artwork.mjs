import { readFileSync, writeFileSync } from 'node:fs';

const source = JSON.parse(readFileSync(new URL('./canva-source.json', import.meta.url)));
const artwork = JSON.parse(readFileSync(new URL('../src/data/artwork.json', import.meta.url)));
const flatten = (elements) => elements.flatMap((e) => e.children ? flatten(e.children) : [e]);
const desktop = flatten(source.pages[1].pages[0].elements);
const mobile = JSON.parse(readFileSync(new URL('./canva-mobile-source.json', import.meta.url)));
const mediaFor = (e) => e.fill?.media || e.paths?.[0]?.fill?.media;
const nodes = artwork.invitation.nodes;
const byMedia = new Map();
for (const e of desktop) {
  const template = nodes.find((n) => Math.abs(n.left-e.left)<.01 && Math.abs(n.top-e.top)<.01);
  const media = mediaFor(e);
  if (template && media?.mediaId && !byMedia.has(media.mediaId)) byMedia.set(media.mediaId, template);
}
const semanticIds = {
  LBThLNz0tSN7c94y:'photo-one-frame', LBwlb17mpgv07YJl:'photo-one-image',
  LBDpxwfyj9hGMKWf:'photo-two-frame', LBs86Yf0YSmjL2yC:'photo-two-image',
  LB8FdxwYx1fp1Vxk:'photo-three-frame', LB4kJ07GXVvW2f5v:'photo-three-image',
  LB3Bq2ScL1H2Jtnf:'ceremony-title', LBzmMhbPwxtQNQRL:'ceremony-click-label',
  LBgWVyjwDy4yFxfh:'ceremony-title', LBZF7BdrvhLch3rB:'ceremony-click-label',
  LB0ggHZbj4Gzym7w:'rsvp-title', LBHFvpSzqCNBX1X6:'rsvp-kindly-label',
  LBfqmMHJ52My4WkS:'rsvp-click-label', LBQ3gqY1qwyYfCyw:'invitation-intro',
  LBTk5vkvrKxT7Y9f:'invitation-names', LBj8jSLSGSGzRYSy:'invitation-date',
};
const result = [];
const counts = new Map();
for (const e of flatten(mobile.elements)) {
  const media = mediaFor(e);
  let template = semanticIds[e.id] ? nodes.find((n)=>n.id===semanticIds[e.id]) : byMedia.get(media?.mediaId);
  if (e.id==='LBw5ZVTccjW9f5cj') {
    const record = result.find((n)=>n.id==='vinyl-disc');
    result.push({...nodes.find((n)=>n.id==='record-label'),left:record.left,top:record.top,width:record.width,height:record.height});
    continue;
  }
  if (media?.type==='video') template = nodes.find((n)=>n.id==='record-play');
  if (!template) throw new Error(`Unmapped mobile element: ${e.id}`);
  const n = {...structuredClone(template),sourceId:e.id};
  for (const k of ['left','top','width','height','rotation','opacity']) n[k]=e[k];
  if (media) {
    n.crop=media.imageBox;
    const fill=e.fill||e.paths?.[0]?.fill;
    n.flipX=fill?.flipX||false; n.flipY=fill?.flipY||false;
  }
  if (e.type==='text') {
    n.regions=e.textRegions.map((r,i)=>({...template.regions[Math.min(i,template.regions.length-1)],text:r.characters,fontSize:r.formatting.fontSize,fontWeight:r.formatting.fontWeight,fontStyle:r.formatting.fontStyle,color:r.formatting.color}));
    const f=e.textRegions[0].formatting;
    n.align=f.textAlign; n.letterSpacing=f.letterSpacing; n.lineHeight=f.lineHeight;
  }
  if (n.id === 'invitation-names') n.contentKey = 'mobileInvitationNames';
  if (n.id === 'ceremony-bunny') n.asset = 'ceremonyBunnyPair';
  if (n.photo) {
    n.photoAsset = n.id.startsWith('photo-one-') ? 'weddingPhoto2' : n.id.startsWith('photo-two-') ? 'weddingPhoto3' : 'weddingPhoto1';
  }
  const count=counts.get(n.id)||0; counts.set(n.id,count+1);
  if(count) n.id+=`-${count+1}`;
  result.push(n);
}
const action=(id,targetId,overrides={})=>{
  const target=result.find((n)=>n.id===targetId),template=nodes.find((n)=>n.id===id);
  result.push({...template,left:target.left,top:target.top,width:target.width,height:target.height,rotation:target.rotation,...(target.photoAsset ? {photoAsset:target.photoAsset}:{}),...overrides});
};
action('music-control','vinyl-disc',{shape:'ellipse'});
const ceremonyTitle = result.find((n)=>n.id==='ceremony-title');
const ceremonyClick = result.find((n)=>n.id==='ceremony-click-label');
action('ceremony-link','ceremony-title',{left:ceremonyTitle.left-30,top:ceremonyTitle.top-10,width:ceremonyTitle.width+65,height:ceremonyClick.top+ceremonyClick.height-ceremonyTitle.top+20});
action('rsvp-link','rsvp-envelope');
for(const photo of ['one','two','three']) action(`photo-${photo}-link`,`photo-${photo}-image`);
// Preserve the complete framing of the final 1366 × 3425 Canva page.
const board={source:{designId:'DAHcfwhqeZg',page:3,title:'Mobile Main Menu',reference:'Mobile Main Menu (3).pdf',...mobile.dimensions},viewport:{left:0,top:0,...mobile.dimensions},background:{asset:'invitationVintageFloral',crop:mobile.background.media.imageBox},nodes:result};
writeFileSync(new URL('../src/data/mobile-artwork.json',import.meta.url),JSON.stringify(board,null,2)+'\n');
console.log(`Built Page 3 mobile artboard: ${result.length} layers and six interactive hotspots.`);
