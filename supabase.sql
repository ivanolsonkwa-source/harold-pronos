create table bookmakers (
  id uuid primary key default gen_random_uuid(),
  nom text not null,
  logo_url text,
  offre text,
  code_promo text,
  lien_affiliation text not null,
  ordre int default 0,
  actif boolean default true,
  created_at timestamptz default now()
);

create table site_settings (
  id int primary key default 1,
  titre text,
  code_promo_principal text,
  email_contact text,
  telephone text,
  adresse text,
  constraint une_seule_ligne check (id = 1)
);

insert into site_settings (id, titre) values (1, 'Ton bonus de bienvenue, chez les meilleurs bookmakers');

alter table bookmakers enable row level security;
alter table site_settings enable row level security;

create policy "lecture publique" on bookmakers for select using (actif = true);
create policy "lecture publique" on site_settings for select using (true);
create policy "admin bookmakers" on bookmakers for all to authenticated using (true) with check (true);
create policy "admin settings" on site_settings for all to authenticated using (true) with check (true);

insert into storage.buckets (id, name, public) values ('logos', 'logos', true) on conflict do nothing;
create policy "logos admin envoi" on storage.objects for insert to authenticated with check (bucket_id = 'logos');
create policy "logos admin suppression" on storage.objects for delete to authenticated using (bucket_id = 'logos');
