begin;
create table if not exists public.payments (
  id bigint generated always as identity primary key,
  invoice_id uuid not null references public.invoices on delete cascade,
  paid_on date not null, amount numeric(12,2) not null check (amount > 0),
  method text not null, notes text not null default '', created_at timestamptz not null default now()
);
create index if not exists payments_invoice on public.payments (invoice_id);
insert into public.payments (invoice_id, paid_on, amount, method, notes)
select id, current_date, paid, 'Earlier entry', 'Total recorded before payment history' from public.invoices i
where paid > 0 and not exists (select 1 from public.payments where invoice_id = i.id);

create or replace function public.sync_paid() returns trigger language plpgsql as $$
declare v uuid := case when tg_op = 'DELETE' then old.invoice_id else new.invoice_id end;
begin
  perform 1 from invoices where id = v for update;
  update invoices set paid = (select coalesce(sum(amount),0) from payments where invoice_id = v) where id = v;
  return null;
end $$;
drop trigger if exists payments_sync on public.payments;
create trigger payments_sync after insert or update or delete on public.payments for each row execute function public.sync_paid();

-- Only completed cases of the invoice's clinic and India-time month can be billed.
create or replace function public.check_invoice_item() returns trigger language plpgsql as $$
begin
  if not exists (select 1 from invoices i join dental_cases c on c.id = new.case_id
    where i.id = new.invoice_id and c.status = 'Completed'
      and lower(btrim(c.clinic_name)) = lower(btrim(i.clinic_name))
      and date_trunc('month', c.completed_at at time zone 'Asia/Kolkata')::date = i.bill_month)
  then raise exception 'Case is not a completed case of this clinic and month'; end if;
  return new;
end $$;
drop trigger if exists invoice_items_check on public.invoice_items;
create trigger invoice_items_check before insert on public.invoice_items for each row execute function public.check_invoice_item();
create unique index if not exists invoice_items_once on public.invoice_items (invoice_id, case_id);
alter table public.invoices drop constraint if exists invoices_month_first;
alter table public.invoices add constraint invoices_month_first check (extract(day from bill_month) = 1);

create or replace function public.update_invoice(p_id uuid, p_discount numeric, p_items jsonb)
returns void language plpgsql as $$
declare v_sub numeric;
begin
  perform 1 from invoices where id = p_id for update;
  delete from invoice_items where invoice_id = p_id and id not in (select (x->>'id')::bigint from jsonb_array_elements(p_items) x);
  update invoice_items t set doctor_name = x->>'doctor_name', patient_name = x->>'patient_name', case_type = x->>'case_type',
    units = (x->>'units')::int, rate = (x->>'rate')::numeric,
    selected_teeth = array(select jsonb_array_elements_text(x->'selected_teeth'))
  from jsonb_array_elements(p_items) x where t.id = (x->>'id')::bigint and t.invoice_id = p_id;
  select sum(amount) into v_sub from invoice_items where invoice_id = p_id;
  if v_sub is null or p_discount < 0 or p_discount > v_sub then raise exception 'Invalid items or discount'; end if;
  update invoices set subtotal = v_sub, discount = p_discount, total = v_sub - p_discount where id = p_id;
end $$;

alter table public.payments enable row level security;
drop policy if exists staff_only on public.payments;
create policy staff_only on public.payments for all to authenticated using (public.is_staff()) with check (public.is_staff());
-- Restrictive: existing policies stay, but every access must also be by staff.
do $$ declare t text; begin
  foreach t in array array['dental_cases','case_prices','business_settings','invoices','invoice_items','payments'] loop
    execute format('drop policy if exists staff_required on public.%I', t);
    execute format('create policy staff_required on public.%I as restrictive for all to public using (public.is_staff()) with check (public.is_staff())', t);
  end loop;
end $$;
commit;
