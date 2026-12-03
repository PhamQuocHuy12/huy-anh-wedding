import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = path => JSON.parse(readFileSync(new URL(path, root), 'utf8'));
const save = (path, value) => writeFileSync(new URL(path, root), JSON.stringify(value, null, 2) + '\n');
const placements = read('tmp/pdfs/gift-reference/placements.json');
const artwork = read('src/data/artwork.json');
const mobile = read('src/data/mobile-artwork.json');

function multiply([a,b,c,d,e,f], [g,h,i,j,k,l]) {
  return [a*g+c*h,b*g+d*h,a*i+c*j,b*i+d*j,a*k+c*l+e,b*k+d*l+f];
}
function inverse([a,b,c,d,e,f]) {
  const det = a*d-b*c;
  return [d/det,-b/det,-c/det,a/det,(c*f-d*e)/det,(b*e-a*f)/det];
}
function frameMatrix(node) {
  const angle = node.rotation*Math.PI/180;
  const co = Math.cos(angle), si = Math.sin(angle);
  const crop = node.crop || {left:0,top:0,width:node.width,height:node.height};
  const cx=node.left+node.width/2,cy=node.top+node.height/2;
  const x=node.left+crop.left-cx,y=node.top+crop.top-cy;
  return [co*crop.width,si*crop.width,-si*crop.height,co*crop.height,cx+co*x-si*y,cy+si*x+co*y];
}
function movePhoto(board, slot, target) {
  const frame = board.nodes.find(node => node.id === `photo-${slot}-frame`);
  const matrix = multiply(target, inverse(frameMatrix(frame)));
  const scale = Math.hypot(matrix[0], matrix[1]);
  const turn = Math.atan2(matrix[1], matrix[0])*180/Math.PI;
  for (const suffix of ['frame','image','link']) {
    const node = board.nodes.find(item => item.id === `photo-${slot}-${suffix}`);
    const cx = node.left+node.width/2,cy=node.top+node.height/2;
    const x = matrix[0]*cx+matrix[2]*cy+matrix[4];
    const y = matrix[1]*cx+matrix[3]*cy+matrix[5];
    node.width *= scale; node.height *= scale;
    node.left = x-node.width/2; node.top = y-node.height/2;
    node.rotation += turn;
    if (node.crop) for (const key of ['left','top','width','height']) node.crop[key] *= scale;
  }
}
for (const [name, board, slots] of [['desktop',artwork.invitation,['three','two','one']],['mobile',mobile,['three','one','two']]]) {
  const placement = placements[name];
  placement.frames.forEach((matrix, index) => movePhoto(board, slots[index], matrix));
  board.nodes = board.nodes.filter(node => !['gift-menu-art','gift-link'].includes(node.id));
  const image = {id:'gift-menu-art',left:placement.left,top:placement.top,width:placement.width,height:placement.height,rotation:0,opacity:1,kind:'image',asset:name==='desktop'?'giftMenuDesktop':'giftMenuMobile'};
  board.nodes.push(image);
  board.nodes.push({...image,id:'gift-link',kind:'action',action:'gifts',label:'Gửi quà mừng',shape:'ellipse'});
}
mobile.source.reference = 'Copy of wedding-bich-phuoc (2).pdf';
save('src/data/artwork.json', artwork);
save('src/data/mobile-artwork.json', mobile);
console.log('Updated desktop and mobile gift-menu artwork and photo placement.');
