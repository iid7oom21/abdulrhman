// Workshop UI only. The After Show shell owns navigation, language and persistence.
export function element(tag, text, cls) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (cls) node.className = cls;
  return node;
}

export function action(id, text, call, primary = false) {
  const button = element('button', text, primary ? 'desk-primary' : 'desk-action');
  button.type = 'button';
  button.dataset.desk = id;
  button.onclick = call;
  return button;
}

export function choice(id, label, options, value, change) {
  const field = element('label', null, 'desk-field');
  const select = element('select');
  select.dataset.desk = id;
  for (const [key, name] of options) select.add(new Option(name, key));
  select.value = value;
  select.onchange = () => change(select.value);
  field.append(element('span', label), select);
  return field;
}

export function desk(ctx, title, brief, kind) {
  const layout = element('article', null, 'report-desk');
  layout.dataset.report = ctx.route;
  const head = element('header', null, 'desk-head');
  head.append(element('p', kind, 'desk-kind'), element('h1', title), element('p', brief));
  const board = element('div', null, 'desk-board');
  const paper = element('section', null, 'desk-paper');
  const console = element('section', null, 'desk-console');
  board.append(paper, console);
  layout.append(head, board);
  ctx.root.replaceChildren(layout);
  return {paper, console};
}

export function focusOn(node) {
  node.tabIndex = -1;
  node.focus();
}

export function uniqueIds(ids, allowed, limit) {
  return Array.isArray(ids) && ids.length <= limit && new Set(ids).size === ids.length &&
    ids.every(id => allowed.includes(id));
}
