import {element, action} from '../night-shell.js';

export {element};
export function control(id, label, listener, className) {
  const button=action(label, listener, className);
  button.dataset.r03=id;
  return button;
}
export function row(...children) {
  const group=element('div',null,'r03-actions');
  group.append(...children);
  return group;
}
export function heading(text, level=2) {return element('h'+level,text);}
export function group(title) {
  const section=element('section',null,'r03-sheet');
  section.append(heading(title));
  return section;
}
export function paragraphs(parent, ...lines) {
  for(const line of lines)parent.append(element('p',line));
}
