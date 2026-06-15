-- Execute este script no Supabase: Painel > SQL Editor > New query > Run

create table if not exists participants (
  id bigint generated always as identity primary key,
  nome text not null,
  telefone text,
  numero text not null,
  camisa text not null default 'M',
  status text not null default 'pendente' check (status in ('pago', 'pendente')),
  created_at timestamptz not null default now()
);

-- Habilita Row Level Security
alter table participants enable row level security;

-- Política simples: permite leitura e escrita pública via chave "anon"
-- (ideal para uso interno/equipe da organização da corrida).
-- Se quiser exigir login, troque estas policies por regras com auth.uid().
create policy "Permitir leitura pública"
  on participants for select
  using (true);

create policy "Permitir inserção pública"
  on participants for insert
  with check (true);

create policy "Permitir atualização pública"
  on participants for update
  using (true);

create policy "Permitir exclusão pública"
  on participants for delete
  using (true);

-- Índice para ordenação/busca por número de peito
create index if not exists idx_participants_numero on participants (numero);
