create table public.tour_agent_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(trim(full_name)) between 1 and 120),
  title text,
  email text not null check (char_length(trim(email)) between 3 and 320),
  phone text,
  headshot_url text,
  instagram_url text,
  linkedin_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

grant select on public.tour_agent_profiles to anon, authenticated;
grant insert, update on public.tour_agent_profiles to authenticated;
grant all on public.tour_agent_profiles to service_role;

alter table public.tour_agent_profiles enable row level security;

create trigger update_tour_agent_profiles_updated_at
before update on public.tour_agent_profiles
for each row execute function public.update_updated_at_column();

insert into public.tour_agent_profiles (user_id, full_name, title, email, phone, headshot_url, instagram_url, linkedin_url) values
  ('f1d4c176-b0d8-48c4-9bda-c17939fe9d60', 'Taylor Sherwood', 'Founder', 'info@echelonpropertygroup.com', '(512) 661-3843', '/__l5e/assets-v1/36bb59e9-6e40-412e-8f77-6e22c9b08871/sell-taylor-portrait.webp', 'https://www.instagram.com/theinvestorbroker', 'https://www.linkedin.com/in/taylorsherwood/'),
  ('4de02360-a862-46dd-838a-35726c6c0346', 'Heather Rupert', 'Advisor', 'heather@echelonpropertygroup.com', null, '/__l5e/assets-v1/34f6a214-0afe-4958-b4ed-3e3b4c6efc19/heather-rupert-headshot.webp', null, null);

alter table public.tours add column agent_id uuid;

update public.tours
set agent_id = 'f1d4c176-b0d8-48c4-9bda-c17939fe9d60'
where agent_id is null;

alter table public.tours
  add constraint tours_agent_id_fkey foreign key (agent_id)
  references public.tour_agent_profiles(user_id) on delete set null;

alter table public.tours alter column agent_id set default auth.uid();
create index tours_agent_id_idx on public.tours(agent_id);

create policy "Public can read live tour advisors"
on public.tour_agent_profiles for select
to anon, authenticated
using (
  exists (
    select 1 from public.tours
    where tours.agent_id = tour_agent_profiles.user_id
      and tours.status = 'published'
      and tours.archived = false
  )
);

create policy "Tour staff can read advisor profiles"
on public.tour_agent_profiles for select
to authenticated
using (
  public.has_role(auth.uid(), 'admin'::public.app_role)
  or public.has_role(auth.uid(), 'tour_editor'::public.app_role)
);

create policy "Tour staff can create their advisor profile"
on public.tour_agent_profiles for insert
to authenticated
with check (
  auth.uid() = user_id
  and (
    public.has_role(auth.uid(), 'admin'::public.app_role)
    or public.has_role(auth.uid(), 'tour_editor'::public.app_role)
  )
);

create policy "Tour staff can update their advisor profile"
on public.tour_agent_profiles for update
to authenticated
using (
  auth.uid() = user_id
  and (
    public.has_role(auth.uid(), 'admin'::public.app_role)
    or public.has_role(auth.uid(), 'tour_editor'::public.app_role)
  )
)
with check (
  auth.uid() = user_id
  and (
    public.has_role(auth.uid(), 'admin'::public.app_role)
    or public.has_role(auth.uid(), 'tour_editor'::public.app_role)
  )
);