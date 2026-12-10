-- Likes and "fun facts" (comments, replies and votes) for the Arda site.
create table if not exists site_likes (
  visitor_id uuid primary key,
  created_at timestamptz not null default now()
);

create table if not exists fun_facts (
  id bigint generated always as identity primary key,
  parent_id bigint references fun_facts (id) on delete cascade,
  visitor_id uuid not null,
  author text not null check (char_length(author) between 1 and 40),
  body text not null check (char_length(body) between 1 and 1200),
  created_at timestamptz not null default now()
);
create index if not exists fun_facts_parent_idx on fun_facts (parent_id, created_at);
create index if not exists fun_facts_visitor_idx on fun_facts (visitor_id, created_at);

create table if not exists fact_votes (
  fact_id bigint not null references fun_facts (id) on delete cascade,
  visitor_id uuid not null,
  value smallint not null check (value in (-1, 1)),
  primary key (fact_id, visitor_id)
);
