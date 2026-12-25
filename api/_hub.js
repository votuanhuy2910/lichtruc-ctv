// Đăng nhập từ UEH Admin Hub. Phiên là giấy phép do máy chủ của Hub cấp, đặt trong cookie HttpOnly.
// Lịch trực chỉ dành cho Admin: mức quyền khác 'admin' đều bị từ chối.
const HUB_URL = (process.env.HUB_URL || 'https://admin-hub-sync.vercel.app').replace(/\/$/, '');
const HUB_APP = process.env.HUB_APP || 'lich-truc';
export const HUB_ONLY = process.env.HUB_ONLY === '1'; // 1: tắt mật khẩu chung, chỉ vào được qua Hub

// Trả về null nếu Hub từ chối (hết hạn, bị khóa, không đủ quyền); lỗi mạng hoặc Hub hỏng thì throw.
async function call(body) {
  const r = await fetch(`${HUB_URL}/api/verify`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ ...body, app: HUB_APP }), signal: AbortSignal.timeout(8000),
  });
  if ([400, 401, 403].includes(r.status)) return null;
  if (!r.ok) throw new Error('hub ' + r.status);
  const d = await r.json();
  return d.level === 'admin' ? d : null;
}

export const redeem = ticket => call({ ticket });
export const cookie = grant => `hub=${grant}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=604800`;

const seen = new Map(); // giấy phép -> { ok, until }; nhớ 2 phút để không hỏi Hub ở mỗi lần gọi
export async function hubAuthed(req) {
  const grant = /(?:^|;\s*)hub=([^;]+)/.exec(req.headers.cookie || '')?.[1];
  if (!grant) return false;
  const hit = seen.get(grant);
  if (hit && hit.until > Date.now()) return hit.ok;
  const ok = !!(await call({ grant }));
  if (seen.size > 200) seen.clear();
  seen.set(grant, { ok, until: Date.now() + 120_000 });
  return ok;
}
