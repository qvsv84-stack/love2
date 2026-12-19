-- Chạy 1 lần trong Supabase > SQL Editor (chạy lại nhiều lần cũng không sao)
create table if not exists public.app_store (
  k text primary key,
  v text not null,
  updated_at timestamptz not null default now()
);
alter table public.app_store enable row level security;
drop policy if exists "app_store_open" on public.app_store;
create policy "app_store_open" on public.app_store for all to anon using (true) with check (true);

-- bật Realtime cho bảng (tuỳ chọn: không bật thì app vẫn nhận dữ liệu mới sau tối đa 3 giây)
do $$ begin
  alter publication supabase_realtime add table public.app_store;
exception when duplicate_object then null; end $$;
