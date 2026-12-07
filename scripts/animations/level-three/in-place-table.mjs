(function () {
  const mix = (from, to, progress) => from + (to - from) * progress;

  function withMissing(keys, other) {
    const all = [...keys];
    for (const [index, key] of other.entries()) {
      if (all.includes(key)) continue;
      const next = other.slice(index + 1).find(candidate => all.includes(candidate));
      all.splice(next === undefined ? all.length : all.indexOf(next), 0, key);
    }
    return all;
  }

  function axis(from, to, position, startSize, endSize) {
    const slots = (keys, other, sizeFor) => {
      let start = 0;
      return new Map(withMissing(keys, other).map(key => {
        const size = keys.includes(key) ? sizeFor(key) : 0;
        const slot = [start, size];
        start += size;
        return [key, slot];
      }));
    };
    const start = slots(from, to, startSize);
    const end = slots(to, from, endSize);
    const keys = position === 0 ? from : position === 1 ? to : [...start.keys()];
    return keys.map(key => {
      const [startOffset, startLength] = start.get(key);
      const [endOffset, endLength] = end.get(key);
      return {
        key, offset: mix(startOffset, endOffset, position), size: mix(startLength, endLength, position),
        movesUp: startLength && endLength && endOffset < startOffset,
        opacity: !startLength ? position : !endLength ? 1 - position : 1,
      };
    });
  }

  function dimensions(table) {
    const rows = table.rowKeys ?? table.rows.map(row => String(row[0]));
    const columns = table.columnKeys ?? table.columns;
    const weights = table.weights ?? columns.map(() => 1);
    const sum = weights.reduce((total, value) => total + value, 0);
    return { rows, columns, width: key => 100 * weights[columns.indexOf(key)] / sum,
      value: (row, column) => table.rows[rows.indexOf(row)]?.[columns.indexOf(column)],
      heading: column => table.columns[columns.indexOf(column)],
      merge: columns[table.mergeColumn] };
  }

  const text = value => value === null ? 'NULL' : String(value ?? '');

  window.drawInPlace = function (scene, progress, node, logicalCells) {
    const from = scene.left[0];
    const to = scene.to ?? from;
    const p = progress * progress * (3 - 2 * progress);
    const current = p < 0.5 ? from : to;
    const a = dimensions(from);
    const b = dimensions(to);
    const rows = axis(a.rows, b.rows, p, () => from.compactRows ? 26 : 34, () => to.compactRows ? 26 : 34);
    const cols = axis(a.columns, b.columns, p, a.width, b.width);
    const headerHeight = 34;
    const card = node('section', 'card data-card');
    card.append(node('h2', '', current.title), node('p', 'meta', current.scope));
    const table = node('table', 'in-place');
    table.style.height = `${headerHeight + Math.max(0, ...rows.map(row => row.offset + row.size))}px`;
    card.append(table);
    if (current.omitted) card.append(node('p', 'in-place-caption', current.omitted));

    function setCell(cell, col, height) {
      cell.style.left = `${col.offset}%`;
      cell.style.width = `${col.size}%`;
      cell.style.height = `${height}px`;
      cell.style.opacity = col.opacity;
      if (col.opacity < 1 || height < 24) cell.dataset.resizing = '';
      return cell;
    }

    const head = table.createTHead().insertRow();
    const body = table.createTBody();
    for (const col of cols) {
      const start = a.heading(col.key);
      const end = b.heading(col.key);
      const label = node('span', '', p < 0.5 ? start ?? end : end ?? start);
      if (start && end && start !== end) label.style.opacity = Math.abs(1 - 2 * p);
      const cell = setCell(node('th', scene.keyColumn === col.key ? 'marked' : ''), col, headerHeight);
      if (scene.keyColumn === col.key) cell.style.zIndex = '1';
      cell.append(label);
      head.append(cell);
    }

    const mergedColumn = a.merge ?? b.merge;
    const spans = new Map();
    if (mergedColumn) {
      for (const row of rows) {
        const group = a.value(row.key, mergedColumn) ?? b.value(row.key, mergedColumn);
        const members = spans.get(group) ?? [];
        members.push(row);
        spans.set(group, members);
      }
    }
    for (const row of rows) {
      const line = body.insertRow();
      line.dataset.key = row.key;
      line.style.top = `${headerHeight + row.offset}px`;
      line.style.height = `${row.size}px`;
      const rearranged = a.rows.length === b.rows.length && a.rows.every(key => b.rows.includes(key));
      const lifted = scene.movingRow === row.key || (!scene.movingRow && rearranged && row.movesUp);
      if (lifted && p > 0 && p < 1) {
        line.style.transform = `translateX(${22 * Math.sin(Math.PI * p)}px)`;
        line.style.zIndex = '2';
      }
      const isTotal = (to.totals ?? from.totals ?? []).includes(row.key);
      const entering = !a.rows.includes(row.key) && scene.to && from.omitted && !to.omitted;
      const group = a.value(row.key, mergedColumn) ?? b.value(row.key, mergedColumn);
      const members = spans.get(group);
      const mergeFraction = a.merge ? 1 : b.merge ? p : 0;
      const logical = [];
      for (const col of cols) {
        const isKey = col.key === mergedColumn;
        if (isKey && mergeFraction === 1 && members[0] !== row) continue;
        const isAnchor = isKey && members[0] === row;
        const spanEnd = isAnchor ? Math.max(...members.map(member => member.offset + member.size)) : 0;
        const height = isAnchor ? mix(row.size, spanEnd - row.offset, mergeFraction) : row.size;
        const start = a.value(row.key, col.key);
        const end = b.value(row.key, col.key);
        const value = node('span', '', text(start === undefined ? end : start));
        if (start === null || end === null) value.dataset.null = '';
        if (/^([A-Z]+[0-9][A-Z0-9-]*|[A-Z]{2,4}|\d+(?:-\d+){0,2})$/.test(value.textContent)) value.dataset.code = '';
        if (isTotal && start === undefined && end !== undefined) value.style.opacity = Math.max(0, 2 * p - 1);
        const classNames = ['numeric'];
        if (isKey || scene.keyColumn === col.key) classNames.push('key');
        if (scene.keptRows?.includes(row.key)) classNames.push('accepted');
        if (scene.rejectedRows?.includes(row.key)) classNames.push('excluded');
        if (scene.countedRows?.includes(row.key) || scene.movingRow === row.key) classNames.push('marked');
        if (isTotal && !isKey) classNames.push('total');
        if (entering) classNames.push('entering');
        const cell = setCell(node('td', classNames.join(' ')), col, height);
        cell.append(value);
        cell.style.opacity = col.opacity * (isAnchor && mergeFraction > 0 ? 1 : row.opacity);
        if (isKey && !isAnchor) cell.style.opacity = 1 - mergeFraction;
        if (isAnchor && mergeFraction > 0) cell.style.zIndex = '1';
        if (scene.keyColumn === col.key && !isKey) cell.style.zIndex = '1';
        if (scene.countedRows?.includes(row.key) && col.key === 'MaNV') cell.append(node('span', 'contribution', '+1'));
        if (row.opacity < 1 || cols.some(column => column.opacity < 1) || (scene.to && p > 0 && p < 1)) cell.dataset.resizing = '';
        line.append(cell);
        logical.push(cell);
      }
      logicalCells.set(line, logical);
    }
    return card;
  };
})();
