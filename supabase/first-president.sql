-- Run manually in the SQL Editor AFTER submitting your own profile.
-- Replace the placeholder with your verified Authentication user UUID.
do $$
declare candidate uuid := 'REPLACE_WITH_YOUR_VERIFIED_USER_UUID';
begin
  lock table public.amj_members in share row exclusive mode;
  if exists(select 1 from public.amj_members where member_role='president') then
    raise exception 'A president already exists';
  end if;
  update public.amj_members set state='active',member_role='president',revision=revision+1
    where id=candidate and state='pending' and member_role='member';
  if not found then raise exception 'No pending profile for this UUID'; end if;
end $$;
