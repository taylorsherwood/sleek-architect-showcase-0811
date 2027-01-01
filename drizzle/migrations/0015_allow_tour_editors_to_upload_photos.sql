-- Tour editors add photos to the tours they build, in the same library admins use.

drop policy if exists "Admins can upload listing media" on storage.objects;
create policy "Tour staff can upload listing media"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'listing-media'
    and (
      (select public.has_role((select auth.uid()), 'admin'))
      or (select public.has_role((select auth.uid()), 'tour_editor'))
    )
  );

drop policy if exists "Admins can update listing media" on storage.objects;
create policy "Tour staff can update listing media"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'listing-media'
    and (
      (select public.has_role((select auth.uid()), 'admin'))
      or (select public.has_role((select auth.uid()), 'tour_editor'))
    )
  )
  with check (
    bucket_id = 'listing-media'
    and (
      (select public.has_role((select auth.uid()), 'admin'))
      or (select public.has_role((select auth.uid()), 'tour_editor'))
    )
  );

drop policy if exists "Admins can delete listing media" on storage.objects;
create policy "Tour staff can delete listing media"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'listing-media'
    and (
      (select public.has_role((select auth.uid()), 'admin'))
      or (select public.has_role((select auth.uid()), 'tour_editor'))
    )
  );