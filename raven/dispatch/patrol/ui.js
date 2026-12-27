export function node(tag,cls,...children){
  const el=document.createElement(tag);
  if(cls)el.className='pt-'+cls;
  el.append(...children.flat().filter(child=>child!=null));
  return el;
}
export const text=s=>node('p','text',s);
export const row=(...els)=>node('div','row',...els);
export const mono=s=>node('bdi','mono',s);
export const photo=n=>'./noir/stills/'+n+'.webp';
export function action(label,fn,cls='action'){
  const b=node('button',cls,label);
  b.type='button';
  b.onclick=()=>fn(b);
  return b;
}
export function picture(i,alt=''){
  const img=node('img','img');
  img.src=photo(i);
  img.alt=alt;
  img.draggable=false;
  return img;
}
