import{createClient}from"https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const KEY="sb_publishable_jgRKlQFfL09zN_uU3P6SnQ_F_1UAJx9",DIRECT="https://cjswxglxyyqrcfbyyjer.supabase.co";
/* không đăng nhập: tắt lưu phiên và tự làm mới token để khỏi tạo khoá và bộ đếm thừa */
const opt={auth:{persistSession:!1,autoRefreshToken:!1,detectSessionInUrl:!1}};
export const SUPABASE_URL=location.origin+"/sb",SUPABASE_KEY=KEY,
  supabase=createClient(SUPABASE_URL,KEY,opt),   /* đọc/ghi dữ liệu qua /sb (Vercel) */
  realtime=createClient(DIRECT,KEY,opt);          /* chỉ dùng cho kênh Realtime (WebSocket) */
