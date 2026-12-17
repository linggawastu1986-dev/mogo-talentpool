drop policy if exists "public and owner service read" on public.services;
drop policy if exists "public and owner rate read" on public.rate_cards;

create policy "public can read active services on published profiles"
on public.services
for select
to anon
using (
  is_active
  and exists (
    select 1 from public.profiles p
    where p.id = services.profile_id
      and p.status = 'verified'::member_status
      and p.is_published = true
  )
);

create policy "authenticated can read public or own services"
on public.services
for select
to authenticated
using (
  (
    is_active
    and exists (
      select 1 from public.profiles p
      where p.id = services.profile_id
        and p.status = 'verified'::member_status
        and p.is_published = true
    )
  )
  or auth.uid() = profile_id
  or public.is_mogo_admin()
);

create policy "public can read public rates on published profiles"
on public.rate_cards
for select
to anon
using (
  is_public
  and exists (
    select 1 from public.profiles p
    where p.id = rate_cards.profile_id
      and p.status = 'verified'::member_status
      and p.is_published = true
  )
);

create policy "authenticated can read public or own rates"
on public.rate_cards
for select
to authenticated
using (
  (
    is_public
    and exists (
      select 1 from public.profiles p
      where p.id = rate_cards.profile_id
        and p.status = 'verified'::member_status
        and p.is_published = true
    )
  )
  or auth.uid() = profile_id
  or public.is_mogo_admin()
);
