import assert from 'node:assert/strict';
import type { Lesson, Ref, Story, Table } from './story-types.mts';
import { arrive, example, project, rowAt, settle, sortInPlace, stepTable, table, takeRows } from './join-scenes.mts';

function arrivalTable(joined: Table, index: number) {
  const total = joined.rows.length;
  const scope = (count: number) => `Đã có ${count} / ${total} cặp trong phần trích`;
  return {
    joinTable: index + 1 === total ? joined :
      takeRows(joined, [...joined.rows.keys()].slice(0, index + 1), scope(index + 1)),
    inFlightScope: scope(index),
  };
}

export default function story({ query, steps }: Lesson): Story {
  const [from, joinContract, joinPay, select, order] = steps;
  const date = '2026-09-30';
  const period = '2026-09';
  assert(query.includes(`hd.NgayBatDau <= '${date.replaceAll('-', '')}'`) &&
    query.includes(`hd.NgayKetThuc >= '${date.replaceAll('-', '')}'`) && query.includes(`bl.KyLuong = '${period}'`));

  const source = stepTable(from, 'NhanVien AS nv');
  const contracts = table(example(joinContract, 'NgayBatDau'), 'HopDong AS hd', 'Trích 5 / 55 hợp đồng', ['MaNV', 'MaHD']);
  const salaries = table(example(joinPay, 'KyLuong'), 'BangLuong AS bl', 'Trích 5 / 86 dòng lương', ['MaNV', 'KyLuong']);
  const contractFields = [0, 1, 2, 3];
  const contractPairs = table({ columns: contractFields.map(i => joinContract.columns[i]),
    rows: joinContract.rows.map(row => contractFields.map(i => row[i])) }, 'Sau INNER JOIN HopDong',
    `Trích ${joinContract.rows.length} / ${joinContract.total} cặp · 4 / 6 cột`, ['MaNV', 'MaHD']);
  const payPairs = stepTable(joinPay, 'Sau INNER JOIN BangLuong', joinPay.rows, ['MaNV', 'MaHD']);
  const projected = project(payPairs, select);
  const sorted = [...projected.rows].sort(([a, , aid], [b, , bid]) =>
    String(a).localeCompare(String(b), 'en') || String(aid).localeCompare(String(bid), 'en'));
  assert.deepEqual(sorted[0], order.rows[0]);
  assert.deepEqual(contractPairs.rows.map(([, , id]) => id), contracts.rows
    .filter(([, , start, end]) => String(start) <= date && (end === null || String(end) >= date))
    .map(([, id]) => id).sort((a, b) => String(a).localeCompare(String(b), 'en')));

  const first = { step: 1, left: [source], right: [contracts] };
  const second = { step: 2, left: [contractPairs], right: [salaries] };
  const expired = contracts.rows.flatMap(([, , , end], index): Ref[] =>
    end !== null && String(end) < date ? [['right', 0, index]] : []);
  const wrongPeriod = salaries.rows.flatMap(([, month], index): Ref[] =>
    month !== period ? [['right', 0, index]] : []);
  const contractLinks: [Ref, Ref][] = [];
  const contractAccepted: Ref[] = [];
  const contractArrivals = contractPairs.rows.map(([employee, , id], output) => {
    const nv = rowAt(source, 0, employee);
    const hd = rowAt(contracts, 1, id);
    contractLinks.push([['left', 0, nv, 0], ['right', 0, hd, 0]]);
    contractAccepted.push(['left', 0, nv], ['right', 0, hd]);
    assert.equal(contracts.rows[hd][0], employee);
    return { ...first, ...arrivalTable(contractPairs, output),
      ...arrive(source, contracts, contractPairs, output,
        [[['left', nv, 0, 1], [0, 1]], [['right', hd, 1, 4], [2, 3]]]),
      note: `${employee} vào cùng hợp đồng ${id} còn hiệu lực tại mốc xét.`,
      accepted: contractAccepted.slice(-2), rejected: expired,
      leadMs: output === 0 ? 220 : 160, holdMs: [420, 500, 900][output] };
  });
  const payLinks: [Ref, Ref][] = [];
  const payAccepted: Ref[] = [];
  const rejectedPay: Ref[] = [['left', 0, rowAt(contractPairs, 0, 'NV041')], ...wrongPeriod];
  const payArrivals = payPairs.rows.map(([employee, , id, , month], output) => {
    const pair = rowAt(contractPairs, 2, id);
    const pay = salaries.rows.findIndex(([maNV, kyLuong]) => maNV === employee && kyLuong === month);
    assert(pay >= 0 && month === period && contractPairs.rows[pair][0] === employee);
    payLinks.push([['left', 0, pair, 0], ['right', 0, pay, 0]]);
    payAccepted.push(['left', 0, pair], ['right', 0, pay]);
    return { ...second, ...arrivalTable(payPairs, output),
      ...arrive(contractPairs, salaries, payPairs, output,
        [[['left', pair, 0, 1, 2, 3], [0, 1, 2, 3]], [['right', pay, 1, 2], [4, 5]]]),
      note: `${employee} giữ ${id} và nhận lương kỳ ${month}.`,
      accepted: payAccepted.slice(-2), rejected: rejectedPay,
      leadMs: output === 0 ? 220 : 160, holdMs: output === 0 ? 700 : 900 };
  });

  return {
    layout: 'join', height: 900,
    alt: 'NV021 có ba hợp đồng, hai hết hạn trước 30/09/2026. HD2024-005 tiếp tục vào JOIN lương. Chỉ kỳ 2026-09 khớp, NV021 nhận 16457000. Hai bước có 45 rồi 43 dòng.',
    caption: 'Hình theo NV021 qua hai ON và đối chiếu thêm NV001, NV041, NV047. JOIN hợp đồng cho 45 cặp toàn bảng. JOIN lương kỳ 2026-09 còn 43. Hai dòng cuối hình là phần trích không liền kề.',
    scenes: [
      { step: 0, note: 'Nguồn có 48 hồ sơ. Theo NV021 qua hai phép kết.', left: [source], right: [], holdMs: 1500 },
      { ...first, note: 'NV021 có hai hợp đồng hết hạn trước 30/09/2026. NV047 không có cặp.',
        accepted: contractAccepted, rejected: expired, links: contractLinks, marks: contractLinks.flat(), holdMs: 2400, still: true },
      ...contractArrivals,
      settle(1, source, contracts, contractPairs, 'Kết hợp đồng được 45 cặp. Dùng chính các cặp này để kết lương.'),
      { ...second, note: 'NV021 nhận dòng cùng mã và đúng kỳ 2026-09. NV041 chỉ có kỳ 2026-08.',
        accepted: payAccepted, rejected: rejectedPay, links: payLinks, marks: [
          ...payLinks.flat(), ...payAccepted.filter(ref => ref[0] === 'right').map(([, , row]): Ref => ['right', 0, row, 1]),
        ], holdMs: 2400, still: true },
      ...payArrivals,
      settle(2, contractPairs, salaries, payPairs, '45 cặp hợp đồng → 43 dòng sau khi đối chiếu kỳ lương.'),
      { step: 3, note: 'SELECT thu KyLuong; ThucLinh giữ nguyên từ dòng lương đã kết.',
        left: [payPairs], right: [], to: projected, holdMs: 1750 },
      ...sortInPlace(4, projected, sorted, 'Xếp MaNV trước, rồi MaHD khi mã nhân viên giống nhau.'),
    ],
  };
}
