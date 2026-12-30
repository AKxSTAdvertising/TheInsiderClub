-- Service-role-only RPC bridge for the private encrypted match room table.
create or replace function public.upsert_match_secret(p_match_id uuid,p_room_id_encrypted text,p_room_password_encrypted text)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  insert into private.match_secrets(match_id,room_id_encrypted,room_password_encrypted,updated_at)
  values(p_match_id,p_room_id_encrypted,p_room_password_encrypted,now())
  on conflict(match_id) do update set room_id_encrypted=excluded.room_id_encrypted,room_password_encrypted=excluded.room_password_encrypted,updated_at=now();
end;
$$;
create or replace function public.read_match_secret(p_match_id uuid)
returns table(room_id_encrypted text,room_password_encrypted text)
language sql security definer set search_path = ''
as $$ select s.room_id_encrypted,s.room_password_encrypted from private.match_secrets s where s.match_id=p_match_id; $$;
revoke all on function public.upsert_match_secret(uuid,text,text) from public,anon,authenticated;
revoke all on function public.read_match_secret(uuid) from public,anon,authenticated;
grant execute on function public.upsert_match_secret(uuid,text,text) to service_role;
grant execute on function public.read_match_secret(uuid) to service_role;
