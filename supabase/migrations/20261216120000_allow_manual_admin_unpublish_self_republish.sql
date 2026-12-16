create or replace function public.member_republish_profile()
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare
  p public.profiles%rowtype;
begin
  if auth.uid() is null then
    raise exception 'Login diperlukan';
  end if;

  select * into p
  from public.profiles
  where id = auth.uid()
  for update;

  if not found then
    raise exception 'Profil tidak ditemukan';
  end if;

  if p.status is distinct from 'verified'::public.member_status then
    raise exception 'Profil harus berstatus verified sebelum dipublikasikan';
  end if;

  if p.unpublished_reason is distinct from 'revision_deadline_expired'
     and p.unpublished_reason is distinct from 'admin_manual' then
    raise exception 'Publikasi mandiri hanya tersedia untuk profil yang di-unpublish oleh admin atau otomatis karena tenggat revisi. Hubungi admin MOGO untuk bantuan.';
  end if;

  if nullif(trim(p.full_name), '') is null
     or nullif(trim(p.headline), '') is null
     or nullif(trim(p.bio), '') is null
     or nullif(trim(p.location), '') is null
     or nullif(trim(p.avatar_url), '') is null
     or coalesce(cardinality(p.skills), 0) = 0 then
    raise exception 'Lengkapi nama, title, deskripsi, lokasi, foto profil, dan minimal satu keahlian sebelum publikasi ulang';
  end if;

  update public.profiles
  set is_published = true,
      unpublished_reason = null,
      profile_review_requested_at = null,
      profile_review_due_at = null,
      admin_review_note = null,
      updated_at = now()
  where id = auth.uid();
end;
$function$;
