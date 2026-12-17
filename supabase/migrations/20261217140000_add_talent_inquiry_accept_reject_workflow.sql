alter type public.inquiry_status add value if not exists 'accepted';
alter type public.inquiry_status add value if not exists 'rejected';

create policy "members respond to own inquiries"
on public.inquiries
for update
to authenticated
using (profile_id = (select auth.uid()))
with check (
  profile_id = (select auth.uid())
  and status::text in ('accepted', 'rejected')
);

create or replace function public.guard_talent_inquiry_response()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if auth.uid() = old.profile_id and not public.is_mogo_admin() then
    if old.status::text <> 'new'
       or new.status::text not in ('accepted', 'rejected')
       or new.id <> old.id
       or new.profile_id <> old.profile_id
       or new.sender_name <> old.sender_name
       or new.sender_email <> old.sender_email
       or new.company_name is distinct from old.company_name
       or new.subject is distinct from old.subject
       or new.message <> old.message
       or new.created_by is distinct from old.created_by
       or new.created_at <> old.created_at then
      raise exception 'Talent hanya dapat menerima atau menolak inquiry baru satu kali.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists guard_talent_inquiry_response on public.inquiries;
create trigger guard_talent_inquiry_response
before update on public.inquiries
for each row execute function public.guard_talent_inquiry_response();
