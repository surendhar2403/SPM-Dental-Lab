begin;
create table if not exists public.staff (user_id uuid primary key references auth.users on delete cascade);
alter table public.staff enable row level security;
create or replace function public.is_staff() returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from staff where user_id = auth.uid()) $$;

create table if not exists public.case_prices (case_type text primary key, rate numeric(10,2) not null check (rate >= 0));
insert into public.case_prices values ('PFM',700),('Zirconia',1200),('Premium Zirconia',1500),('CD',4000) on conflict do nothing;
create table if not exists public.business_settings (id int primary key default 1 check (id = 1), data jsonb not null default '{}');
insert into public.business_settings (data) values ('{"Business name":"SPM DENTAL CARE"}') on conflict do nothing;

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  clinic_name text not null, bill_month date not null,
  created_at timestamptz not null default now(),
  business jsonb not null,
  subtotal numeric(12,2) not null, discount numeric(12,2) not null default 0,
  total numeric(12,2) not null check (total >= 0),
  paid numeric(12,2) not null default 0 check (paid >= 0 and paid <= total),
  status text generated always as (case when paid >= total then 'Paid' when paid > 0 then 'Partially Paid' else 'Pending' end) stored
);
create unique index if not exists invoices_clinic_month on public.invoices (lower(btrim(clinic_name)), bill_month);
create table if not exists public.invoice_items (
  id bigint generated always as identity primary key,
  invoice_id uuid not null references public.invoices on delete cascade,
  case_id uuid references public.dental_cases on delete set null,
  doctor_name text not null, patient_name text not null, case_type text not null,
  units int not null check (units > 0), selected_teeth text[] not null default '{}',
  rate numeric(10,2) not null check (rate > 0), amount numeric(12,2) generated always as (units * rate) stored
);
create index if not exists invoice_items_invoice on public.invoice_items (invoice_id);

create or replace function public.create_invoice(p_clinic text, p_month date, p_discount numeric, p_items jsonb)
returns uuid language plpgsql security invoker as $$
declare v_id uuid; v_sub numeric;
begin
  select sum((i->>'units')::int * (i->>'rate')::numeric) into v_sub from jsonb_array_elements(p_items) i;
  if v_sub is null or p_discount < 0 or p_discount > v_sub then raise exception 'Invalid items or discount'; end if;
  insert into invoices (clinic_name, bill_month, business, subtotal, discount, total)
  values (p_clinic, p_month, (select data from business_settings where id = 1), v_sub, p_discount, v_sub - p_discount)
  returning id into v_id;
  insert into invoice_items (invoice_id, case_id, doctor_name, patient_name, case_type, units, selected_teeth, rate)
  select v_id, nullif(i->>'case_id','')::uuid, i->>'doctor_name', i->>'patient_name', i->>'case_type',
    (i->>'units')::int, array(select jsonb_array_elements_text(i->'selected_teeth')), (i->>'rate')::numeric
  from jsonb_array_elements(p_items) i;
  return v_id;
end $$;

do $$ declare t text; begin
  foreach t in array array['dental_cases','case_prices','business_settings','invoices','invoice_items'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists staff_only on public.%I', t);
    execute format('create policy staff_only on public.%I for all to authenticated using (public.is_staff()) with check (public.is_staff())', t);
  end loop;
end $$;
commit;
