insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('catalog-images', 'catalog-images', true, 5242880, array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Catalog images are visible to admins" on storage.objects;
drop policy if exists "Admins upload catalog images" on storage.objects;
drop policy if exists "Admins update catalog images" on storage.objects;
drop policy if exists "Admins delete catalog images" on storage.objects;

create policy "Catalog images are visible to admins"
on storage.objects for select to authenticated
using (bucket_id = 'catalog-images' and private.is_admin());

create policy "Admins upload catalog images"
on storage.objects for insert to authenticated
with check (bucket_id = 'catalog-images' and private.is_admin());

create policy "Admins update catalog images"
on storage.objects for update to authenticated
using (bucket_id = 'catalog-images' and private.is_admin())
with check (bucket_id = 'catalog-images' and private.is_admin());

create policy "Admins delete catalog images"
on storage.objects for delete to authenticated
using (bucket_id = 'catalog-images' and private.is_admin());
