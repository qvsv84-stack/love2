/* api/doc-lich-anh.js — đọc ảnh chụp bảng lịch học (Excel/web) -> JSON các dòng.
   Cần biến môi trường ANTHROPIC_API_KEY trên Vercel (tuỳ chọn ANTHROPIC_MODEL). */
const PROMPT = `Ảnh là bảng lịch học (tiếng Việt). Đọc TẤT CẢ các dòng dữ liệu, bỏ dòng tiêu đề.
Với mỗi dòng trả về: date (ngày học dạng DD/MM/YYYY), thu (số thứ: 2-7, hoặc "CN"), time (nguyên văn cột Thời gian, ví dụ "11 - 14"), room (nguyên văn cột Phòng, ví dụ "B3-005 (C2-01)" hoặc "Online (1)").
Chỉ trả về JSON hợp lệ, không giải thích, không dùng markdown, đúng dạng:
{"rows":[{"date":"15/12/2026","thu":"3","time":"11 - 14","room":"B4-102"}]}`;

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Chỉ nhận POST' });
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return res.status(500).json({ error: 'Chưa cấu hình ANTHROPIC_API_KEY trên Vercel' });
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = null; } }
  const img = body && body.image, mt = (body && body.media_type) || 'image/jpeg';
  if (!img || typeof img !== 'string' || img.length > 4e6) return res.status(400).json({ error: 'Ảnh thiếu hoặc quá lớn' });
  if (!/^image\/(jpeg|png|webp)$/.test(mt)) return res.status(400).json({ error: 'Định dạng ảnh không hỗ trợ' });
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5',
        max_tokens: 4000,
        messages: [{ role: 'user', content: [
          { type: 'image', source: { type: 'base64', media_type: mt, data: img } },
          { type: 'text', text: PROMPT }
        ] }]
      })
    });
    const j = await r.json();
    if (!r.ok) return res.status(502).json({ error: (j && j.error && j.error.message) || ('Anthropic HTTP ' + r.status) });
    const txt = ((j.content || []).find(c => c.type === 'text') || {}).text || '';
    const m = /\{[\s\S]*\}/.exec(txt);
    if (!m) return res.status(502).json({ error: 'Không đọc được bảng trong ảnh' });
    const out = JSON.parse(m[0]);
    if (!Array.isArray(out.rows)) return res.status(502).json({ error: 'Kết quả không đúng dạng' });
    return res.status(200).json({ rows: out.rows.slice(0, 300) });
  } catch (e) {
    return res.status(502).json({ error: 'Lỗi đọc ảnh: ' + (e && e.message || e) });
  }
};
