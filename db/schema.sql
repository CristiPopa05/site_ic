-- Schema bazei de date pentru formularul de contact (PostgreSQL / Neon).
-- Rulează o singură dată în Neon: Console → SQL Editor → lipești tot fișierul → Run.

create type contact_status as enum ('nou', 'citit', 'raspuns', 'arhivat', 'spam');

create table contact_messages (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz not null default now(),

  -- câmpurile din formular
  name            text not null check (char_length(name) between 2 and 120),
  email           text not null check (char_length(email) between 5 and 254),
  phone           text          check (char_length(phone) <= 30),
  subject         text          check (char_length(subject) <= 200),
  message         text not null check (char_length(message) between 10 and 5000),

  -- GDPR: dovada acordului și versiunea textului bifat
  consent         boolean not null check (consent),
  consent_version text not null,

  -- pentru firmă (se completează manual din Neon sau dintr-un panou viitor)
  status          contact_status not null default 'nou',
  replied_at      timestamptz,
  internal_note   text,

  -- anti-spam: hash al IP-ului (nu IP-ul în clar), browser, pagina de trimitere
  ip_hash         text,
  user_agent      text,
  page            text
);

create index contact_messages_created_at_idx on contact_messages (created_at desc);
create index contact_messages_status_idx     on contact_messages (status);
create index contact_messages_ip_idx         on contact_messages (ip_hash, created_at desc);

-- Interogări utile:
--   mesajele noi:        select * from contact_messages where status = 'nou' order by created_at desc;
--   marchează răspuns:   update contact_messages set status = 'raspuns', replied_at = now() where id = '...';
--   GDPR, ștergere 2 ani: delete from contact_messages where created_at < now() - interval '2 years';
