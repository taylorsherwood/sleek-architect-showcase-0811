-- Buyer tours: a tour editor builds and manages tours the same way an admin does.

drop policy if exists "Admins can insert tours" on public.tours;
create policy "Tour staff can insert tours"
  on public.tours for insert to authenticated
  with check (
    (select public.has_role((select auth.uid()), 'admin'))
    or (select public.has_role((select auth.uid()), 'tour_editor'))
  );

drop policy if exists "Admins can update tours" on public.tours;
create policy "Tour staff can update tours"
  on public.tours for update to authenticated
  using (
    (select public.has_role((select auth.uid()), 'admin'))
    or (select public.has_role((select auth.uid()), 'tour_editor'))
  )
  with check (
    (select public.has_role((select auth.uid()), 'admin'))
    or (select public.has_role((select auth.uid()), 'tour_editor'))
  );

drop policy if exists "Admins can delete tours" on public.tours;
create policy "Tour staff can delete tours"
  on public.tours for delete to authenticated
  using (
    (select public.has_role((select auth.uid()), 'admin'))
    or (select public.has_role((select auth.uid()), 'tour_editor'))
  );

drop policy if exists "Admins can select tours" on public.tours;
create policy "Tour staff can select tours"
  on public.tours for select to authenticated
  using (
    (select public.has_role((select auth.uid()), 'admin'))
    or (select public.has_role((select auth.uid()), 'tour_editor'))
    or (status = 'published' and archived = false)
  );

-- Property stops on a tour.

drop policy if exists "Admins can insert tour stops" on public.tour_stops;
create policy "Tour staff can insert tour stops"
  on public.tour_stops for insert to authenticated
  with check (
    (select public.has_role((select auth.uid()), 'admin'))
    or (select public.has_role((select auth.uid()), 'tour_editor'))
  );

drop policy if exists "Admins can update tour stops" on public.tour_stops;
create policy "Tour staff can update tour stops"
  on public.tour_stops for update to authenticated
  using (
    (select public.has_role((select auth.uid()), 'admin'))
    or (select public.has_role((select auth.uid()), 'tour_editor'))
  )
  with check (
    (select public.has_role((select auth.uid()), 'admin'))
    or (select public.has_role((select auth.uid()), 'tour_editor'))
  );

drop policy if exists "Admins can delete tour stops" on public.tour_stops;
create policy "Tour staff can delete tour stops"
  on public.tour_stops for delete to authenticated
  using (
    (select public.has_role((select auth.uid()), 'admin'))
    or (select public.has_role((select auth.uid()), 'tour_editor'))
  );

drop policy if exists "Admins can select tour stops" on public.tour_stops;
create policy "Tour staff can select tour stops"
  on public.tour_stops for select to authenticated
  using (
    (select public.has_role((select auth.uid()), 'admin'))
    or (select public.has_role((select auth.uid()), 'tour_editor'))
    or (exists (
      select 1 from public.tours t
      where t.id = tour_stops.tour_id
        and t.status = 'published'
        and t.archived = false
    ))
  );

-- Buyer reactions on a tour: readable, never written from the admin area.

drop policy if exists "Admins can read tour feedback" on public.tour_feedback;
create policy "Tour staff can read tour feedback"
  on public.tour_feedback for select to authenticated
  using (
    (select public.has_role((select auth.uid()), 'admin'))
    or (select public.has_role((select auth.uid()), 'tour_editor'))
  );