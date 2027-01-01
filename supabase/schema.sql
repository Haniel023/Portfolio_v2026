-- Jeth.Dev database. Paste all of this into Supabase > SQL Editor and press Run.
-- It is safe to run again: nothing is dropped and no content is overwritten.

-- ── Who may edit ────────────────────────────────────────────
-- Signing up is not enough to edit the site: the account must be listed here.
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.admins enable row level security; -- no policies: nobody can read or change it through the API
revoke all on public.admins from anon, authenticated;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

-- ── Portfolio content (profile, projects, experience, skills) ──
create table if not exists public.site_content (
  id text primary key default 'main' check (id = 'main'),
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.site_content enable row level security;

drop policy if exists "Anyone can read content" on public.site_content;
create policy "Anyone can read content" on public.site_content
  for select to anon, authenticated using (true);
drop policy if exists "Admin adds content" on public.site_content;
create policy "Admin adds content" on public.site_content
  for insert to authenticated with check ((select public.is_admin()));
drop policy if exists "Admin updates content" on public.site_content;
create policy "Admin updates content" on public.site_content
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

revoke all on public.site_content from anon, authenticated;
grant select on public.site_content to anon, authenticated;
grant insert, update on public.site_content to authenticated;

-- ── My human side ───────────────────────────────────────────
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  type text not null check (type in ('story', 'poem', 'photos', 'video')),
  title text not null check (length(trim(title)) between 1 and 200),
  body text not null default '',
  photos jsonb not null default '[]' check (jsonb_typeof(photos) = 'array'),
  video_url text not null default '' check (video_url = '' or video_url ~* '^https?://'),
  post_date date not null default current_date,
  published boolean not null default false,
  heart_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists posts_by_date on public.posts (published, post_date desc, created_at desc);
alter table public.posts enable row level security;

drop policy if exists "Anyone can read published posts" on public.posts;
create policy "Anyone can read published posts" on public.posts
  for select to anon, authenticated using (published or (select public.is_admin()));
drop policy if exists "Admin adds posts" on public.posts;
create policy "Admin adds posts" on public.posts
  for insert to authenticated with check ((select public.is_admin()));
drop policy if exists "Admin updates posts" on public.posts;
create policy "Admin updates posts" on public.posts
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "Admin deletes posts" on public.posts;
create policy "Admin deletes posts" on public.posts
  for delete to authenticated using ((select public.is_admin()));

revoke all on public.posts from anon, authenticated;
grant select on public.posts to anon, authenticated;
grant insert, update, delete on public.posts to authenticated;

-- ── Crayon hearts ───────────────────────────────────────────
create table if not exists public.post_hearts (
  post_id uuid not null references public.posts (id) on delete cascade,
  visitor_id uuid not null, -- a random id kept in the visitor's browser
  created_at timestamptz not null default now(),
  primary key (post_id, visitor_id)
);
alter table public.post_hearts enable row level security; -- no policies: only toggle_heart touches it
revoke all on public.post_hearts from anon, authenticated;

create or replace function public.toggle_heart(p_post uuid, p_visitor uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_liked boolean := false;
  v_count integer;
begin
  -- Locks the post so two hearts at once can't miscount
  perform 1 from public.posts where id = p_post and published for update;
  if not found then
    raise exception 'Post not found';
  end if;

  delete from public.post_hearts where post_id = p_post and visitor_id = p_visitor;
  if not found then
    insert into public.post_hearts (post_id, visitor_id) values (p_post, p_visitor);
    v_liked := true;
  end if;

  select count(*) into v_count from public.post_hearts where post_id = p_post;
  update public.posts set heart_count = v_count where id = p_post;
  return jsonb_build_object('liked', v_liked, 'count', v_count);
end;
$$;

revoke all on function public.is_admin() from public;
revoke all on function public.toggle_heart(uuid, uuid) from public;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.toggle_heart(uuid, uuid) to anon, authenticated;

-- ── Photos and screenshots ──────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 10485760, array['image/webp', 'image/png', 'image/jpeg'])
on conflict (id) do nothing;

drop policy if exists "Admin reads media" on storage.objects;
create policy "Admin reads media" on storage.objects
  for select to authenticated using (bucket_id = 'media' and (select public.is_admin()));
drop policy if exists "Admin uploads media" on storage.objects;
create policy "Admin uploads media" on storage.objects
  for insert to authenticated with check (bucket_id = 'media' and (select public.is_admin()));
drop policy if exists "Admin deletes media" on storage.objects;
create policy "Admin deletes media" on storage.objects
  for delete to authenticated using (bucket_id = 'media' and (select public.is_admin()));
