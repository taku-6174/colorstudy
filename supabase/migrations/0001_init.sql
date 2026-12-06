-- コロル: アカウントと進み具合の保存（Supabase の SQL Editor でそのまま実行する）
-- 本人のデータは本人しか読み書きできない（Row Level Security）。

-- ユーザーID（8文字の英数字。表示・問い合わせ用）
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  short_id text not null unique,
  created_at timestamptz not null default now()
);

-- 進み具合と設定（アプリの localStorage と同じ形の JSON）
create table if not exists public.progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  settings jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.progress enable row level security;

drop policy if exists "自分のプロフィールを読む" on public.profiles;
create policy "自分のプロフィールを読む" on public.profiles for select using (auth.uid() = id);

drop policy if exists "自分の進み具合を読む" on public.progress;
create policy "自分の進み具合を読む" on public.progress for select using (auth.uid() = user_id);
drop policy if exists "自分の進み具合を作る" on public.progress;
create policy "自分の進み具合を作る" on public.progress for insert with check (auth.uid() = user_id);
drop policy if exists "自分の進み具合を書きかえる" on public.progress;
create policy "自分の進み具合を書きかえる" on public.progress for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 8文字のユーザーIDを作る（まぎらわしい 0 O 1 I L は使わない）
create or replace function public.make_short_id() returns text
language plpgsql as $$
declare
  chars text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  s text;
begin
  loop
    s := '';
    for i in 1..8 loop
      s := s || substr(chars, 1 + floor(random() * length(chars))::int, 1);
    end loop;
    exit when not exists (select 1 from public.profiles where short_id = s);
  end loop;
  return s;
end $$;

-- 新しいユーザーができたら、プロフィールと空の進み具合を作る
create or replace function public.on_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, short_id) values (new.id, public.make_short_id());
  insert into public.progress (user_id) values (new.id);
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.on_new_user();

-- アカウント削除（アプリの「アカウントを削除」から呼ぶ。本人のものだけ消せる）
create or replace function public.delete_account() returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then
    raise exception 'not signed in';
  end if;
  delete from auth.users where id = auth.uid();
end $$;

revoke all on function public.delete_account() from public, anon;
grant execute on function public.delete_account() to authenticated;
