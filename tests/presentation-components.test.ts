import { beforeAll, describe, expect, it } from 'vitest';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import SqlCode from '../src/components/presentations/SqlCode.astro';
import SqlFlow from '../src/components/presentations/SqlFlow.astro';
import QueryFigure from '../src/components/presentations/QueryFigure.astro';
import FunctionDiagram from '../src/components/presentations/FunctionDiagram.astro';

let container: AstroContainer;
beforeAll(async () => { container = await AstroContainer.create(); });

describe('presentation SQL blocks', () => {
  it('SqlCode marks keywords and literals', async () => {
    const html = await container.renderToString(SqlCode, { props: { sql: "SELECT MaNV FROM NhanVien WHERE MaPB = N'KD'" } });
    expect(html).toMatch(/<pre[^>]*class="sql-code/);
    expect(html).toMatch(/<b[^>]*>SELECT<\/b>/);
    // Astro may escape the quotes inside text.
    expect(html).toMatch(/<b[^>]*class="literal[^"]*"[^>]*>N(?:'|&#39;)KD(?:'|&#39;)<\/b>/);
  });

  it('SqlFlow syntax mode shows a function card instead of a query', async () => {
    const html = await container.renderToString(SqlFlow, { props: {
      id: 't', note: 'n', heading: 'h', example: 'label',
      syntax: [{ code: 'RIGHT(chuỗi, số_ký_tự)', meaning: 'Lấy số_ký_tự ký tự từ bên phải' }],
      nested: "CONCAT(RIGHT(MaNV, 3), N' - ', UPPER(HoTen))",
    } });
    for (const text of ['Cấu trúc hàm', 'số_ký_tự', 'Hàm lồng nhau: đọc từ trong ra ngoài', 'UPPER']) expect(html).toContain(text);
    expect(html).not.toContain('Cấu trúc câu SQL');
    expect(html).not.toContain('Thứ tự xử lý logic');
  });

  it('SqlFlow query mode keeps the logic-order rail', async () => {
    const html = await container.renderToString(SqlFlow, { props: {
      id: 'q', note: 'n', sql: 'SELECT MaNV\nFROM NhanVien', explanation: 'e',
      steps: [['FROM', 'NhanVien'], ['SELECT', 'MaNV']], focus: 1,
    } });
    expect(html).toContain('Cấu trúc câu SQL');
    expect(html).toContain('Thứ tự xử lý logic');
  });
});

describe('practice questions for reading SQL', () => {
  it('QueryFigure shows the query and assumption before the answer, outside the steps panel', async () => {
    const html = await container.renderToString(QueryFigure, { props: {
      scene: '2-7-strings', query: "SELECT MaNV\nFROM NhanVien\nWHERE MaPB = 'IT';",
      question: 'Câu này trả gì?', answer: 'Đáp án', caption: 'Trích', columns: ['MaNV'], rows: [['NV007']],
      assumption: 'Giả sử dữ liệu chốt ngày 21/10/2026.',
    } });
    const steps = html.indexOf('<details class="steps"');
    expect(steps).toBeGreaterThan(-1);
    expect(html.indexOf('sql-code')).toBeGreaterThan(-1);
    expect(html.indexOf('sql-code')).toBeLessThan(html.indexOf('class="task"'));
    expect(html.indexOf('class="task"')).toBeLessThan(html.indexOf('class="result"'));
    expect(html.indexOf('Giả sử dữ liệu chốt')).toBeGreaterThan(-1);
    expect(html.indexOf('Giả sử dữ liệu chốt')).toBeLessThan(steps);
    expect(html.slice(steps)).not.toContain('<pre');
    expect(html.slice(steps)).toContain('<ol');
  });
});

describe('function diagrams on structure slides', () => {
  it.each([
    ['missing', ['(chưa có)', 'tu.ov@hrmdemo.vn'], ['NV044', 'NV008']],
    ['convert', ['103', '20260403'], ['31/02/2026', 'Ba dấu cách']],
    ['month', ['31/10/2026', '01/11/2026', '01/12/2026'], ['HD20']],
    ['days', ['20/11/2026', '= 30'], ['HD2025-014', '31/10', '10 ngày']],
  ] as const)('FunctionDiagram %s teaches without the practice answer', async (example, must, never) => {
    const html = await container.renderToString(FunctionDiagram, { props: { id: 'f', heading: 'h', example } });
    for (const text of must) expect(html).toContain(text);
    for (const text of never) expect(html).not.toContain(text);
  });
});
