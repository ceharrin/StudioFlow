-- Extend studios with business info
alter table studios
  add column if not exists description  text,
  add column if not exists phone        text,
  add column if not exists website      text,
  add column if not exists address      text;

-- Extend profiles with owner bio
alter table profiles
  add column if not exists bio text;

-- Avatar storage bucket (public read)
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

-- Storage RLS: anyone can read avatars
create policy "avatars are publicly readable"
  on storage.objects for select
  using (bucket_id = 'avatars');

-- Storage RLS: authenticated users can upload their own avatar
create policy "users can upload their own avatar"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- Storage RLS: users can update/delete their own avatar
create policy "users can update their own avatar"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
