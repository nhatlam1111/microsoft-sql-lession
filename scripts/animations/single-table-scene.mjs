// Each beat uses the preview renderer's positions, lead and final hold.
const source = ['from', 2, 1400, 600];
const condition = ['test', 2, 2200, 600];
const mark = ['mark', 2, 1900, 500];
const collapse = ['collapse', 9, 300, 1300];
const project = ['project', 9, 350, 700];
const rename = ['alias', 9, 300, 2600];
const extra = 'GioiTinh';
const units = {
  '2-1-select': { height: 532, shown: ['MaNV', 'HoTen', extra, 'NgayVaoLam'], tests: [], beats: [source, project, rename] },
  '2-2-where': { height: 540, shown: ['MaNV', 'HoTen', 'MaPB', 'TrangThai', extra], tests: ['MaPB'], beats: [source, mark, collapse, project, rename] },
  '2-3-conditions': { height: 580, shown: ['MaNV', 'HoTen', 'MaPB', 'NgayVaoLam', extra], tests: ['MaPB', 'NgayVaoLam'], beats: [source, condition, mark, collapse, project, rename] },
};
const widths = { MaNV: 1.15, HoTen: 2.5, MaPB: 1.1, TrangThai: 1.4, NgayVaoLam: 1.55 };
const coded = new Set(['MaNV', 'MaPB', 'NgayVaoLam']);
const grid = document.querySelector('.grid');
const sql = document.querySelector('pre');
const cue = document.querySelector('#cue');
const scope = document.querySelector('#scope');
let config, query, from, where, select, records, names, aliases;

function same(left, right) {
  return JSON.stringify(left) === JSON.stringify(right);
}

function readChecks(row) {
  const value = column => row[from.columns.indexOf(column)];
  const department = value('MaPB');
  const single = /^WHERE MaPB = '([^']+)'$/.exec(where.focus);
  if (config.tests.length === 1 && single) return [department === single[1]];
  const compound = /^WHERE MaPB IN \('([^']+)', '([^']+)'\)\s+AND NgayVaoLam BETWEEN '(\d{8})' AND '(\d{8})'$/.exec(where.focus);
  const date = value('NgayVaoLam');
  if (config.tests.length === 2 && compound && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    const [, roomA, roomB, firstDay, lastDay] = compound;
    const day = date.replaceAll('-', '');
    return [[roomA, roomB].includes(department), firstDay <= day && day <= lastDay];
  }
  throw Error('Điều kiện lọc đã đổi. Kiểm lại cảnh minh họa.');
}

window.prepare = data => {
  config = units[data.id];
  from = data.steps[0];
  select = data.steps.at(-1);
  where = data.steps.find(step => step.clause === 'WHERE');
  const expected = where ? 'FROM,WHERE,SELECT' : 'FROM,SELECT';
  if (!config || data.id !== document.body.dataset.unit || data.steps.map(step => step.clause).join() !== expected || from.focus !== 'FROM NhanVien') {
    throw Error('Unit hoặc luồng SQL đã đổi. Kiểm lại cảnh minh họa.');
  }
  const clean = text => text.replace(/\s+/g, ' ').trim();
  query = data.query.replaceAll('\t', '  ');
  names = config.shown.filter(column => column !== extra);
  aliases = Object.fromEntries(names.map((name, index) => [name, select.columns[index]]));
  const projection = names.map(name => `${name} AS [${aliases[name]}]`).join(', ');
  if (clean(query) !== `SELECT ${projection} ${from.focus}${where ? ' ' + clean(where.focus) : ''};` ||
      !config.shown.every(column => from.columns.includes(column)) || from.rows.length !== 4 ||
      (!where && clean(from.sql) !== 'SELECT * FROM NhanVien;')) {
    throw Error('SQL hoặc cột nguồn đã đổi. Kiểm lại cảnh minh họa.');
  }
  records = from.rows.map(row => {
    const values = Object.fromEntries(config.shown.map(column => [column, row[from.columns.indexOf(column)]]));
    const checks = where ? readChecks(row) : [];
    return { key: values.MaNV, values, checks, kept: checks.every(Boolean) };
  });
  const kept = records.filter(record => record.kept);
  if (!same(kept.map(record => names.map(name => record.values[name])), select.rows) || select.total !== (where ?? from).total ||
      (where && (!same(records.map(record => [record.key, ...record.checks]), where.checks?.rows) ||
        !same(kept.map(record => config.shown.map(name => record.values[name])),
          where.rows.map(row => config.shown.map(name => row[where.columns.indexOf(name)])))))) {
    throw Error('Dữ liệu bước không khớp phép lọc hoặc chọn cột.');
  }
  return { width: 1080, height: config.height, scenes: config.beats.map(([state, positions, leadMs, holdMs]) => ({ state, positions, leadMs, holdMs })) };
};

function el(tag, classes, text) {
  const node = document.createElement(tag);
  node.className = classes;
  if (text !== undefined) node.textContent = text;
  return node;
}

function drawSql(phase) {
  const active = phase === 'from' ? from.focus : ['alias', 'project'].includes(phase) ? select.focus : where.focus;
  const focus = active.replaceAll('\t', '  ');
  const index = query.indexOf(focus);
  if (index === -1) throw Error('Đoạn SQL tô sáng cần khớp với câu chính.');
  sql.replaceChildren(query.slice(0, index));
  for (const part of focus.split(/( AS \[[^\]]+\])/g)) {
    const highlight = phase === 'alias' ? part.startsWith(' AS ') : !part.startsWith(' AS ');
    sql.append(highlight ? el('mark', '', part) : part);
  }
  sql.append(query.slice(index + focus.length));
}

window.draw = (index, progress) => {
  const [phase] = config.beats[index];
  drawSql(phase);
  const projecting = phase === 'project' || phase === 'alias';
  const rowFade = phase === 'collapse' ? progress : Number(projecting);
  const colFade = phase === 'project' ? progress : Number(phase === 'alias');
  const alias = phase === 'alias' ? progress : 0;
  const showChecks = phase === 'test' || phase === 'mark' || (phase === 'collapse' && progress < 1);
  const cols = colFade === 1 ? names : config.shown;
  const shown = records.filter(record => rowFade < 1 || record.kept);
  const [room, day, both] = where?.checks?.totals ?? [];
  const filterCue = config.tests.length === 2 ? `Cả ${from.total} hồ sơ: ${room} đúng phòng, ${day} đúng khoảng ngày, ${both} đạt cả hai.` :
    `Ba dòng KD đạt. NV001 mã KT bị gạch; NV020 vẫn có trạng thái Đã nghỉ.`;
  cue.textContent = {
    from: 'Chọn bảng NhanVien làm nguồn.',
    test: 'So mã phòng và khoảng ngày trên từng dòng. Cần đạt cả hai điều kiện.',
    mark: filterCue,
    collapse: 'Thu dòng bị loại. Các dòng đạt dồn lên trong cùng bảng.',
    project: 'Giữ các cột được chọn theo đúng thứ tự trong SELECT.',
    alias: 'Đặt tiêu đề theo bí danh trong SELECT.',
  }[phase];
  scope.textContent = `Trích ${shown.length}/${rowFade === 1 ? (where ?? from).total : from.total} hồ sơ · ${cols.length}/${projecting && colFade === 1 ? names.length : from.columns.length} cột`;
  grid.style.setProperty('--cols', cols.map(column => column === extra ? `${167 * (1 - colFade)}px` : `minmax(0, ${widths[column]}fr)`).join(' '));
  grid.style.setProperty('--extra-opacity', 1 - colFade);

  function cell(column, text) {
    const classes = ['cell', coded.has(column) && 'code', projecting && column === extra && 'omitted', colFade > 0 && column !== extra && 'picked'];
    const element = el('div', classes.filter(Boolean).join(' '));
    element.dataset.column = column;
    element.append(el('span', 'value', text ?? 'NULL'));
    return element;
  }

  const header = el('div', 'row header');
  for (const column of cols) {
    const heading = cell(column, alias > 0.5 ? aliases[column] : column);
    if (alias > 0) {
      heading.classList.toggle('aliasing', alias > 0.5);
      heading.firstElementChild.style.opacity = Math.abs(1 - 2 * alias);
    }
    header.append(heading);
  }
  grid.replaceChildren(header);
  for (const record of shown) {
    const filtering = where && !['from', 'test'].includes(phase) && colFade === 0;
    const row = el('div', filtering ? `row ${record.kept ? 'kept' : 'rejected'}` : 'row');
    row.dataset.key = record.key;
    if (!record.kept) {
      row.style.setProperty('--row-scale', 1 - rowFade);
      row.style.opacity = 1 - rowFade;
    }
    for (const column of cols) {
      const element = cell(column, record.values[column]);
      const checkIndex = config.tests.indexOf(column);
      if (showChecks && checkIndex !== -1) {
        const passed = record.checks[checkIndex];
        element.classList.add(passed ? 'pass' : 'fail');
        element.append(el('span', 'verdict', passed ? '✓' : '×'));
      }
      row.append(element);
    }
    grid.append(row);
  }
};
