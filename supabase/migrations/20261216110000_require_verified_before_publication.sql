create or replace function public.admin_set_profile_publication(p_profile_id uuid, p_is_published boolean)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare
  target_status public.member_status;
begin
  if not public.is_mogo_admin() then
    raise exception 'not authorized';
  end if;

  select status into target_status
  from public.profiles
  where id = p_profile_id
  for update;

  if not found then
    raise exception 'profile not found';
  end if;

  if p_is_published then
    if target_status <> 'verified' then
      raise exception 'profile must be verified before publication';
    end if;

    update public.profiles
    set is_published = true,
        unpublished_reason = null,
        profile_review_requested_at = null,
        profile_review_due_at = null,
        updated_at = now()
    where id = p_profile_id;
  else
    update public.profiles
    set is_published = false,
        unpublished_reason = 'admin_manual',
        updated_at = now()
    where id = p_profile_id;
  end if;
end;
$function$;
