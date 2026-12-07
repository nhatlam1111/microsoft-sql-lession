const sql = document.querySelector('pre');
const cue = document.querySelector('#cue');
const scope = document.querySelector('#scope');
const grid = document.querySelector('.grid');
const widths = { MaNV: 1.12, HoTen: 1.9, MaPB: 0.85, NgayVaoLam: 1.45, NgayNghiViec: 1.9, TrangThai: 1.25, Email: 2.35, EmailKetQua: 2.35 };
const monospace = new Set(['MaNV', 'MaPB', 'MaCD', 'NgayVaoLam', 'NgayNghiViec']);
let story;

window.prepare = data => {
  story = data;
  sql.style.fontSize = story.sqlFontSize ? `${story.sqlFontSize}px` : '';
  return { width: 1080, height: story.height, scenes: story.timings };
};

function node(tag, className, text = '') {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}

function drawSql({ focus, aliases }) {
  const start = story.query.indexOf(focus);
  if (start < 0) throw Error(`Không tìm thấy đoạn SQL cần tô sáng: ${focus}`);
  sql.replaceChildren(story.query.slice(0, start));
  const projection = focus.includes(' AS [');
  for (const part of focus.split(/( AS \[[^\]]+\])/g)) {
    const rename = part.startsWith(' AS ');
    const active = aliases ? rename : !projection || !rename;
    sql.append(active && part ? node('mark', '', part) : part);
  }
  sql.append(story.query.slice(start + focus.length));
}

function cellText(value) {
  if (value === null) return 'NULL';
  if (typeof value === 'object') return '';
  return value === '' ? "''" : String(value);
}

// Columns only enter or leave during a beat. Retained cells stay on the same row baseline.
window.draw = (index, progress) => {
  const beat = story.timings[index];
  const { state, to = state, kept = [], removed = [], marked = [], columns = [], cutoff } = beat;
  const p = progress * progress * (3 - 2 * progress);
  const current = p === 1 ? to : state;
  const displayedColumns = p > 0 && p < 1 ? [...state.columns, ...to.columns.filter(column => !state.columns.includes(column))] : current.columns;
  const rowHeight = parseFloat(getComputedStyle(grid).getPropertyValue('--row-height'));
  drawSql(beat);
  cue.textContent = beat.note;
  const addedColumns = current.addedColumns ?? 0;
  const sourceColumnCount = current.columns.length - addedColumns;
  const columnCount = sourceColumnCount === current.totalColumns ? sourceColumnCount : `${sourceColumnCount}/${current.totalColumns}`;
  scope.textContent = `${current.keys.length < current.total ? `Trích ${current.keys.length}/${current.total}` : current.total} dòng · ${columnCount} cột${addedColumns ? ` nguồn + ${addedColumns} cột tính` : ''}`;
  grid.style.setProperty('--cols', displayedColumns.map(column => {
    const fraction = !state.columns.includes(column) ? p : !to.columns.includes(column) ? 1 - p : 1;
    return `minmax(0, ${(story.widths?.[column] ?? widths[column] ?? 1) * fraction}fr)`;
  }).join(' '));

  function cell(column, value, active = false) {
    const element = node('div', `cell${monospace.has(column) ? ' code' : ''}${active ? ' active' : ''}`);
    element.dataset.column = column;
    const fraction = state.columns.includes(column) ? (to.columns.includes(column) ? 1 : 1 - p) : p;
    if (fraction < 1) element.style.opacity = fraction;
    element.append(node('span', 'value', cellText(value)));
    return element;
  }

  const header = node('div', 'row header');
  for (const column of displayedColumns) {
    const label = table => table.headings?.[table.columns.indexOf(column)] ?? column;
    const element = cell(column, label(current.columns.includes(column) ? current : to), columns.includes(column));
    if (beat.aliases && label(state) !== label(to) && p > 0) {
      element.firstElementChild.textContent = p < 0.5 ? label(state) : label(to);
      element.firstElementChild.style.opacity = Math.abs(1 - 2 * p);
      element.classList.toggle('aliasing', p >= 0.5);
    }
    header.append(element);
  }
  grid.replaceChildren(header);

  for (const [rowIndex, key] of current.keys.entries()) {
    const row = node('div', 'row');
    row.dataset.key = key;
    row.classList.toggle('kept', kept.includes(key));
    row.classList.toggle('matched', marked.includes(key));
    row.classList.toggle('rejected', removed.includes(key));
    row.classList.toggle('cutoff', cutoff === key);
    const target = to.keys.indexOf(key);
    if (target < 0) {
      row.style.setProperty('--row-scale', 1 - p);
      row.style.opacity = 1 - p;
    }
    if (beat.sorted && p > 0 && p < 1 && target !== rowIndex) {
      const moving = key === beat.movingKey;
      const lift = moving ? 9 * Math.sin(Math.PI * p) : 0;
      row.classList.toggle('matched', moving || marked.includes(key));
      row.style.transform = `translate(${lift}px, ${(target - rowIndex) * rowHeight * p}px)`;
      row.style.zIndex = moving ? '2' : '0';
    }
    for (const column of displayedColumns) {
      const currentIndex = current.columns.indexOf(column);
      const nextValue = to.rows[target]?.[to.columns.indexOf(column)];
      const value = currentIndex === -1 ? nextValue : current.rows[rowIndex][currentIndex];
      const revealing = value !== null && typeof value === 'object' && nextValue !== undefined &&
        (nextValue === null || typeof nextValue !== 'object');
      const showResult = revealing && p >= 0.5;
      const highlight = columns.includes(column) && (!marked.length || marked.includes(key));
      const element = cell(column, showResult ? nextValue : value, highlight);
      if (showResult) element.firstElementChild.style.opacity = 2 * p - 1;
      row.append(element);
    }
    grid.append(row);
  }
};
