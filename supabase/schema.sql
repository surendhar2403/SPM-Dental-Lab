-- Dental Lab Management System: Supabase / PostgreSQL schema
-- Run this in the Supabase SQL Editor when you are ready to connect a database.

create table if not exists public.dental_cases (
  id            uuid primary key default gen_random_uuid(),
  case_no       bigint generated always as identity (start with 1001),
  clinic_name   text        not null,
  doctor_name   text        not null,
  patient_name  text        not null,
  case_type     text        not null check (case_type in ('PFM', 'Zirconia', 'Premium Zirconia', 'CD', 'RPD')),
  units         integer     not null check (units between 1 and 99),
  selected_teeth text[]     not null default '{}',
  status        text        not null default 'Pending' check (status in ('Pending', 'Completed')),
  received_at   timestamptz not null default now(),
  completed_at  timestamptz
);

-- For a table that already exists:
alter table public.dental_cases
  add column if not exists selected_teeth text[] not null default '{}';

create index if not exists cases_doctor_name_idx on public.dental_cases (lower(doctor_name));
create index if not exists cases_status_idx on public.dental_cases (status);
create index if not exists cases_received_at_idx on public.dental_cases (received_at desc);

-- Keeps completed_at in sync with status, whichever client makes the change.
create or replace function public.set_completed_at()
returns trigger
language plpgsql
as $$
begin
  if new.status = 'Completed' and (tg_op = 'INSERT' or old.status is distinct from 'Completed') then
    new.completed_at := now();
  elsif new.status = 'Pending' then
    new.completed_at := null;
  end if;
  return new;
end;
$$;

drop trigger if exists cases_set_completed_at on public.dental_cases;
create trigger cases_set_completed_at
  before insert or update on public.dental_cases
  for each row execute function public.set_completed_at();

-- Row Level Security.
-- There is no login yet, so no policies are defined: the anon key cannot read or write.
-- When you add authentication, add policies for the "authenticated" role, for example:
--
--   create policy "Staff can manage cases" on public.dental_cases
--     for all to authenticated using (true) with check (true);
alter table public.dental_cases enable row level security;
