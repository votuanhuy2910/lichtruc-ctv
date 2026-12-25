// UEH Admin Hub gửi vé tới đây; đổi vé lấy phiên rồi vào thẳng lịch.
import { cookie, redeem } from './_hub.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  if (req.method !== 'POST') return res.status(405).send('Hãy mở Lịch trực từ UEH Admin Hub.');
  let d;
  try { d = await redeem(String(req.body?.ticket || '')); } catch (e) {
    console.error(e);
    return res.status(502).send('Không kết nối được máy chủ đăng nhập của Hub. Hãy thử lại sau.');
  }
  if (!d) return res.status(403).send('Lịch trực chỉ dành cho quản trị viên. Nếu bạn là quản trị viên, hãy đóng tab và mở lại từ Hub.');
  res.setHeader('Set-Cookie', cookie(d.grant));
  res.setHeader('Location', '/');
  return res.status(303).end();
}
