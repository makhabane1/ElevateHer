-- Grant baseline privileges so the public API (anon/authenticated roles) can reach the tables.
-- RLS policies still control what each role can actually see or change.

grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to anon, authenticated;
grant insert, update, delete on all tables in schema public to anon, authenticated;
grant usage on all sequences in schema public to anon, authenticated;

-- Storage buckets were created by 0001; ensure anon/authenticated can list them
grant usage on schema storage to anon, authenticated;
