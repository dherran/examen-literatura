export const t = key => window.GabrielUI.t(key);
export const lang = () => window.GabrielUI.preferences().lang;
export const date = value => value ? new Date(value).toLocaleString(lang(), { dateStyle:'medium',timeStyle:'short' }) : '—';
export const number = value => value === null ? '—' : new Intl.NumberFormat(lang(), { maximumFractionDigits:2 }).format(value);

export function el(tag, text, attrs = {}) {
  const node = document.createElement(tag);
  if (text !== null && text !== undefined) node.textContent = text;
  for (const [key, value] of Object.entries(attrs)) {
    if (value !== false && value !== null && value !== undefined) node.setAttribute(key, value === true ? '' : value);
  }
  return node;
}

export const p = text => el('p', text);
export const heading = (level, text) => el('h' + level, text);
export function link(text, href, button = false) {
  return el('a', text, { href, class:button ? 'aula-button secondary' : null });
}
export function button(text, handle, options = {}) {
  const node = el('button', text, { type:handle ? 'button' : 'submit', class:'aula-button' + (options.secondary ? ' secondary' : ''), disabled:options.disabled, id:options.id });
  if (handle) node.addEventListener('click', handle);
  return node;
}
export function box(...children) {
  const node = el('div', null, { class:'aula-panel' });
  node.append(...children);
  return node;
}
export function actions(...children) {
  const node = el('div', null, { class:'aula-actions' });
  node.append(...children);
  return node;
}
export function field(text, control) {
  const label = el('label', null, { class:'aula-field' });
  label.append(el('span', text), control);
  return label;
}
export function input(type, name, value = '', attrs = {}) {
  return el('input', null, { class:'aula-control', type, name, value, ...attrs });
}
export function select(name, options, value) {
  const node = el('select', null, { class:'aula-control', name });
  for (const [key, label] of options) node.append(new Option(label, key, false, String(value) === String(key)));
  return node;
}
export function onSubmit(form, handler) {
  form.addEventListener('submit', event => {
    event.preventDefault();
    handler(new FormData(form));
  });
  return form;
}
export function table(title, cols, rows) {
  if (!rows.length) return p(t('none'));
  const wrap = el('div', null, { class:'aula-table-wrap', tabindex:'0', role:'region', 'aria-label':title });
  const result = el('table', null, { class:'aula-table' });
  const header = el('thead');
  const line = el('tr');
  for (const col of cols) line.append(el('th', col, { scope:'col' }));
  header.append(line);
  const body = el('tbody');
  for (const row of rows) {
    const tr = el('tr');
    for (const value of row) {
      const td = el('td');
      td.append(value ?? '—');
      tr.append(td);
    }
    body.append(tr);
  }
  result.append(el('caption', title), header, body);
  wrap.append(result);
  return wrap;
}
export function bars(title, rows) {
  if (!rows.length) return p(t('none'));
  const chart = el('div', null, { class:'aula-bars', role:'group', 'aria-label':title });
  for (const [label, value] of rows) {
    const row = el('label');
    row.append(el('span', label), el('meter', null, { min:0, max:100, value }), el('span', number(value) + ' %'));
    chart.append(row);
  }
  return chart;
}
export function download(name, text, type = 'application/json') {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = el('a', null, { href:url, download:name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export const jsonDownload = (name, data) => download(name + '.json', JSON.stringify(data, null, 2));
export async function fileText(file) {
  if (!file || file.size > 5000000) throw new Error('schema');
  return file.text();
}
