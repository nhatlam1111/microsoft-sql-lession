import { beforeAll, describe, expect, it } from 'vitest';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import SqlCode from '../src/components/presentations/SqlCode.astro';
import SqlFlow from '../src/components/presentations/SqlFlow.astro';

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
