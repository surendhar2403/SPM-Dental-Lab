-- Allows 'Premium Zirconia'. Changes only the case_type rule; no rows are touched.
begin;
do $$
declare c record;
begin
  for c in
    select con.conname from pg_constraint con
    join pg_attribute a on a.attrelid = con.conrelid and a.attnum = any(con.conkey)
    where con.conrelid = 'public.dental_cases'::regclass
      and con.contype = 'c' and a.attname = 'case_type'
  loop
    execute format('alter table public.dental_cases drop constraint %I', c.conname);
  end loop;
end $$;
alter table public.dental_cases add constraint dental_cases_case_type_check
  check (case_type in ('PFM', 'Zirconia', 'Premium Zirconia', 'CD', 'RPD'));
commit;
