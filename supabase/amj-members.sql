-- AMJ Maroc / Phase 2. Run once as the project owner.
begin;
create schema if not exists amj_private;
revoke all on schema amj_private from public, anon, authenticated;
grant usage on schema amj_private to authenticated;

create table public.amj_members (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check(length(trim(full_name)) between 2 and 90),
  city text not null check(length(trim(city)) between 2 and 70),
  member_role text not null default 'member' check(member_role in ('member','secretary','treasurer','president')),
  state text not null default 'pending' check(state in ('pending','active','suspended')),
  joined_at timestamptz not null default now(),
  revision int not null default 0
);
alter table public.amj_members enable row level security;
revoke all on public.amj_members from public,anon,authenticated;
grant select on public.amj_members to authenticated;

create function amj_private.office() returns text language sql stable security definer
set search_path = '' as $$
  select member_role from public.amj_members where id=auth.uid() and state='active';
$$;
revoke all on function amj_private.office() from public,anon;
grant execute on function amj_private.office() to authenticated;

create policy amj_directory on public.amj_members for select to authenticated using (
 id=(select auth.uid()) or (select amj_private.office()) in ('president','secretary')
 or (state='active' and (select amj_private.office())='treasurer')
);

create function public.amj_profile(p_name text,p_city text) returns void
language plpgsql security definer set search_path='' as $$
begin
  if not exists(select 1 from auth.users where id=auth.uid() and email_confirmed_at is not null)
    then raise exception 'Email confirmation required'; end if;
  insert into public.amj_members(id,full_name,city) values (auth.uid(),trim(p_name),trim(p_city))
  on conflict(id) do update set full_name=excluded.full_name,city=excluded.city,
    revision=amj_members.revision+1 where amj_members.state<>'suspended';
  if not found then raise exception 'Suspended'; end if;
end;
$$;

create function public.amj_review(p_id uuid,p_state text,p_role text,p_revision int) returns void
language plpgsql security definer set search_path='' as $$
declare actor text; target public.amj_members;
begin
  if auth.uid() is null or auth.uid()=p_id then raise exception 'Forbidden'; end if;
  select member_role into actor from public.amj_members where id=auth.uid() and state='active' for update;
  if actor is null or actor not in ('president','secretary') then raise exception 'Forbidden'; end if;
  select * into target from public.amj_members where id=p_id for update;
  if not found or target.revision is distinct from p_revision then raise exception 'Refresh required'; end if;
  if target.member_role='president' or p_role='president'
    or p_state not in ('active','suspended')
    or (actor='secretary' and (target.member_role<>'member' or p_role<>'member'))
    or (p_role<>target.member_role and (target.state<>'active' or p_state<>'active'))
    then raise exception 'Forbidden'; end if;
  update public.amj_members set state=p_state,member_role=p_role,revision=revision+1 where id=p_id;
end;
$$;
revoke all on function public.amj_profile(text,text), public.amj_review(uuid,text,text,int) from public,anon;
grant execute on function public.amj_profile(text,text), public.amj_review(uuid,text,text,int) to authenticated;
commit;
