create table public.vehicles (id int generated always as identity primary key, name text not null unique, summary text not null, power text not null, acceleration text not null, top_speed text not null, photo_query text not null);
create table public.subscribers (id uuid primary key default gen_random_uuid(), email text not null unique check (email = lower(email) and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' and length(email) <= 200), created_at timestamptz not null default now());
create table public.contact_messages (id uuid primary key default gen_random_uuid(), user_id uuid default auth.uid() references auth.users on delete set null, name text not null check (length(name) between 2 and 80), email text not null check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' and length(email) <= 200), message text not null check (length(message) between 10 and 2000), created_at timestamptz not null default now());

alter table public.vehicles enable row level security;
alter table public.subscribers enable row level security;
alter table public.contact_messages enable row level security;

revoke all on public.vehicles, public.subscribers, public.contact_messages from anon, authenticated;
grant select on public.vehicles to anon, authenticated;
grant insert (email) on public.subscribers to anon, authenticated;
grant insert (name, email, message) on public.contact_messages to anon, authenticated;

create policy "read vehicles" on public.vehicles for select using (true);
create policy "subscribe" on public.subscribers for insert to anon, authenticated with check (true);
create policy "send message" on public.contact_messages for insert to anon, authenticated with check (user_id is not distinct from auth.uid());

insert into public.vehicles (name, summary, power, acceleration, top_speed, photo_query) values
('911 Carrera','The everyday icon.','394 PS','4.1 s','294 km/h','Porsche 911 992 Carrera'),
('911 GT3 RS','Track aerodynamics, road plates.','525 PS','3.2 s','296 km/h','Porsche 992 GT3 RS'),
('Taycan Turbo S','Electric, with up to 952 PS on launch.','952 PS','2.4 s','260 km/h','Porsche Taycan Turbo S'),
('918 Spyder','The plug-in hybrid hypercar.','887 PS','2.6 s','345 km/h','Porsche 918 Spyder');
