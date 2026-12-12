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
