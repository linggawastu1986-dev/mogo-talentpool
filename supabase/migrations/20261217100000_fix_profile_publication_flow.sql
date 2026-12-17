create or replace function public.admin_review_profile(profile_id uuid, decision public.member_status, review_note text default null)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare
  target public.profiles%rowtype;
  profile_complete boolean;
begin
  if not public.is_mogo_admin() then
    raise exception 'not authorized';
  end if;
  if decision not in ('verified', 'revision_requested') then
    raise exception 'invalid decision';
  end if;
  if decision = 'revision_requested' and coalesce(trim(review_note), '') = '' then
    raise exception 'revision note is required';
  end if;

  select * into target
  from public.profiles
  where id = profile_id
  for update;

  if not found then
    raise exception 'profile not found';
  end if;

  profile_complete :=
    nullif(trim(target.full_name), '') is not null
    and nullif(trim(target.headline), '') is not null
    and nullif(trim(target.bio), '') is not null
    and nullif(trim(target.location), '') is not null
    and nullif(trim(target.avatar_url), '') is not null
    and coalesce(cardinality(target.skills), 0) > 0;

  update public.profiles
  set status = decision,
      admin_review_note = case when decision = 'revision_requested' then trim(review_note) else null end,
      is_published = case when decision = 'verified' and profile_complete then true else is_published end,
      unpublished_reason = case when decision = 'verified' and profile_complete then null else unpublished_reason end,
      updated_at = now()
  where id = profile_id;
end;
$function$;

create or replace function public.admin_set_profile_publication(p_profile_id uuid, p_is_published boolean)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare
  target public.profiles%rowtype;
begin
  if not public.is_mogo_admin() then
    raise exception 'not authorized';
  end if;

  select * into target
  from public.profiles
  where id = p_profile_id
  for update;

  if not found then
    raise exception 'profile not found';
  end if;

  if p_is_published then
    if target.status <> 'verified' then
      raise exception 'profile must be verified before publication';
    end if;
    if nullif(trim(target.full_name), '') is null
       or nullif(trim(target.headline), '') is null
       or nullif(trim(target.bio), '') is null
       or nullif(trim(target.location), '') is null
       or nullif(trim(target.avatar_url), '') is null
       or coalesce(cardinality(target.skills), 0) = 0 then
      raise exception 'profile is verified but incomplete; request profile completion before publishing';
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

create or replace function public.submit_profile_for_review()
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare
  target public.profiles%rowtype;
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;

  select * into target
  from public.profiles
  where id = auth.uid()
  for update;

  if not found then
    raise exception 'profile not found';
  end if;

  if target.status not in ('draft', 'revision_requested') then
    raise exception 'profile cannot be submitted in its current status';
  end if;

  if nullif(trim(target.full_name), '') is null
     or nullif(trim(target.headline), '') is null
     or nullif(trim(target.bio), '') is null
     or nullif(trim(target.location), '') is null
     or nullif(trim(target.avatar_url), '') is null
     or coalesce(cardinality(target.skills), 0) = 0 then
    raise exception 'complete your name, headline, bio, location, profile photo, and at least one skill before requesting verification';
  end if;

  update public.profiles
  set status = 'pending_review',
      admin_review_note = null,
      updated_at = now()
  where id = auth.uid();
end;
$function$;