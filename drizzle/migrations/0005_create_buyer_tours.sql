create type public.app_tour_status as enum ('draft', 'published');

create table public.tours (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  buyer_name text not null,
  tour_date date,
  area text,
  start_location text,
  start_time text,
  co_agent_name text,
  intro_message text,
  status public.app_tour_status not null default 'draft',
  archived boolean not null default false,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);

create table public.tour_stops (
  id uuid primary key default gen_random_uuid(),
  tour_id uuid not null references public.tours(id) on delete cascade,
  display_order integer not null default 0,
  address text not null,
  arrival_time text,
  list_price numeric,
  beds numeric,
  baths numeric,
  sqft integer,
  mls_number text,
  photo_url text,
  buyer_note text,
  agent_note text,
  created_at timestamp with time zone not null default now()
);

create table public.tour_feedback (
  id uuid primary key default gen_random_uuid(),
  tour_id uuid not null references public.tours(id) on delete cascade,
  stop_id uuid references public.tour_stops(id) on delete cascade,
  reaction text not null,
  comment text,
  created_at timestamp with time zone not null default now()
);

create index tour_stops_tour_id_idx on public.tour_stops (tour_id, display_order);
create index tour_feedback_tour_id_idx on public.tour_feedback (tour_id);
create index tour_feedback_stop_id_idx on public.tour_feedback (stop_id);

grant select on public.tours to anon;
grant select, insert, update, delete on public.tours to authenticated;
grant all on public.tours to service_role;

grant select on public.tour_stops to anon;
grant select, insert, update, delete on public.tour_stops to authenticated;
grant all on public.tour_stops to service_role;

grant insert on public.tour_feedback to anon, authenticated;
grant select on public.tour_feedback to authenticated;
grant all on public.tour_feedback to service_role;

alter table public.tours enable row level security;
alter table public.tour_stops enable row level security;
alter table public.tour_feedback enable row level security;

create policy "Admins can select tours" on public.tours
  for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')) or (status = 'published' and archived = false));

create policy "Admins can insert tours" on public.tours
  for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));

create policy "Admins can update tours" on public.tours
  for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));

create policy "Admins can delete tours" on public.tours
  for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

create policy "Anyone can read published tours" on public.tours
  for select to anon
  using (status = 'published' and archived = false);

create policy "Admins can select tour stops" on public.tour_stops
  for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')) or exists (
    select 1 from public.tours t
    where t.id = tour_stops.tour_id and t.status = 'published' and t.archived = false
  ));

create policy "Admins can insert tour stops" on public.tour_stops
  for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));

create policy "Admins can update tour stops" on public.tour_stops
  for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));

create policy "Admins can delete tour stops" on public.tour_stops
  for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

create policy "Anyone can read stops on published tours" on public.tour_stops
  for select to anon
  using (exists (
    select 1 from public.tours t
    where t.id = tour_stops.tour_id and t.status = 'published' and t.archived = false
  ));

create policy "Anyone can submit tour feedback" on public.tour_feedback
  for insert to anon, authenticated
  with check (reaction in ('love', 'pass') and char_length(coalesce(comment, '')) <= 500);

create policy "Admins can read tour feedback" on public.tour_feedback
  for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

create trigger update_tours_updated_at before update on public.tours
  for each row execute function public.update_updated_at_column();