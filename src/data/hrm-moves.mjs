const moves = [
  { from: '2-8-ham-ngay-tham-nien', to: '2-11-moc-thoi-gian-hr', exerciseCount: 3 },
  { from: '2-9-case-when-ham-if', to: '2-12-case-when-ham-if', exerciseCount: 3 },
];

const newLessons = new Set([
  '2-8-chuyen-kieu-du-lieu',
  '2-9-tinh-toan-ty-le',
  '2-10-ham-ngay',
]);

/** @param {string} slug */
const idPrefix = slug => slug.split('-').slice(0, 2).join('-');

const movedNums = new Map(moves.map(({ from, to }) => [
  idPrefix(from).replace('-', '.'), idPrefix(to).replace('-', '.'),
]));

/** @param {string} num */
export function numAtV6(num) {
  return movedNums.get(num) ?? num;
}

/** @param {string} slug @param {number} n */
export function hrmExerciseId(slug, n) {
  const move = moves.find(({ to }) => to === slug);
  if (move && n <= move.exerciseCount) return `${idPrefix(move.from)}-${n}`;
  return move || newLessons.has(slug) ? `hrm-${idPrefix(slug)}-${n}` : null;
}

/** @param {string} base */
export function hrmRoutes(base) {
  const prefix = base.replace(/\/$/, '');
  return Object.fromEntries(moves.flatMap(({ from, to, exerciseCount }) => [
    [`/bai/${from}/`, `${prefix}/bai/${to}/`],
    ...Array.from({ length: exerciseCount }, (_, i) => [
      `/bai/${from}/bai-tap/${i + 1}/`,
      `${prefix}/bai/${to}/bai-tap/${i + 1}/`,
    ]),
  ]));
}

const intermediateMoves = [
  ['3-10-subquery-trong-select', '3-10-subquery-select-from', ['3-10-1','3-10-2','3-10-3'], 1],
  ['3-11-subquery-trong-from', '3-10-subquery-select-from', ['3-11-1','3-11-2','3-11-3'], 4],
  ['3-12-cte-tung-buoc', '3-11-cte-tung-buoc', ['4-1-1','4-1-2','4-1-3'], 1],
  ['3-13-xep-hang-row-number-rank', '3-12-xep-hang-row-number-rank', ['4-2-1','4-2-2','4-2-3'], 1],
  ['3-14-truy-xuat-dong', '3-13-truy-xuat-dong', ['3-14-1',null,'3-14-3'], 1],
  ['3-15-tong-hop-voi-over', '3-14-tong-hop-voi-over', ['3-15-1','3-15-2','3-15-3'], 1],
  ['3-18-pivot-xoay-bang', '3-15-pivot-xoay-bang', ['4-4-1','4-4-2','4-4-3'], 1],
];

const retired = new Set(['3-16-luy-ke-so-thang-truoc','3-17-thong-ke-cua-so']);
const intermediateNew = new Set([
  '3-16-hieu-luc-ngay-chot','3-17-khoang-thoi-gian','3-18-chi-so-nhan-su',
  '3-20-doi-soat-cong-luong','3-21-uat-bao-cao-phong',
]);
const intermediateNums = new Map(intermediateMoves.map(([from,to]) =>
  [idPrefix(from).replace('-','.'), idPrefix(to).replace('-','.')]));
const retiredNums = new Set([...retired].map(slug => idPrefix(slug).replace('-','.')));

/** @param {string} num */
export function numAtV7(num) {
  return retiredNums.has(num) ? null : intermediateNums.get(num) ?? num;
}

/** Translate a v6 slug. Call once, since historic PIVOT slugs were reused. @param {string} slug */
export function hrmSlugV7(slug) {
  return retired.has(slug) ? null : intermediateMoves.find(([from]) => from === slug)?.[1] ?? slug;
}

/** @param {string} slug @param {number} n */
export function hrmExerciseIdV7(slug, n) {
  const ids = intermediateMoves.find(([, to, ids, first]) => to === slug && n >= first && n < first + ids.length);
  if (ids) return ids[2][n - ids[3]] ?? `hrm-${idPrefix(slug)}-${n}`;
  return intermediateNew.has(slug) ? `hrm-${idPrefix(slug)}-${n}` : hrmExerciseId(slug, n);
}

/** @param {string} base */
export function hrmRoutesV7(base) {
  const prefix = base.replace(/\/$/, '');
  return {
    ...hrmRoutes(base),
    ...Object.fromEntries(intermediateMoves.flatMap(([from, to, ids, first]) => [
      [`/bai/${from}/`, `${prefix}/bai/${to}/`],
      ...ids.flatMap((id, i) => id ? [[
        `/bai/${from}/bai-tap/${i + 1}/`, `${prefix}/bai/${to}/bai-tap/${i + first}/`,
      ]] : []),
    ])),
  };
}
