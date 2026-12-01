import {validAlleyPlan} from './alley-rules.js';
import {buildingColors} from './alley-materials.js';
import {drawAlley, buildingAnchor} from './alley-art.js';

const names = {
  quay: ['من الرصيف', 'From the quay'],
  roof: ['من السطح', 'From the rooftop'],
  square: ['من الساحة نحو البحر', 'From the square towards the sea']
};

export function townGeometry(plan) {
  if (!validAlleyPlan(plan)) return null;
  const buildings=[];
  for (const [cell,height] of plan.cells.entries()) {
    if (height) buildings.push({cell,height,colors:[...buildingColors(cell)],anchor:buildingAnchor(plan,cell)});
  }
  return buildings.length ? {version:1,camera:plan.camera,buildings} : null;
}

// The stored image and its close-up anchors use the same camera as the player's drawing.
export function captureTown(plan, lang) {
  const town=townGeometry(plan);
  if (!town) return null;
  const canvas=document.createElement('canvas');
  canvas.width=640;canvas.height=360;
  if (!drawAlley(canvas,plan)) return null;
  const thumbnail=canvas.toDataURL('image/webp',.9);
  if (thumbnail.length>=512000 || !/^data:image\/(?:webp|png);base64,/.test(thumbnail)) return null;
  const title=names[town.camera][lang==='en'?1:0];
  const count=new Intl.NumberFormat(lang==='ar'?'ar-u-nu-arab':'en').format(town.buildings.length);
  const prompt=lang==='en'?`Houses in this plan: ${count}. ${title}.`:`عدد البيوت في المخطّط ${count}. اللقطة ${title}.`;
  return {id:'coastal-shot',sceneNumber:1,title,prompt,duration:5,camera:'static-tripod',transition:'cut',thumbnail,town};
}

export function townFile(board) {
  return {format:'raven-coastal-board',version:1,board};
}
