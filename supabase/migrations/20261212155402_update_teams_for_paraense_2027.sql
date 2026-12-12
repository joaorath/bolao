-- Mantém os registros históricos, mas retira da seleção
-- os clubes que não disputarão a Série A1 de 2027.
update public.teams
set
  active = false
where
  competition = 'Campeonato Paraense';

-- Atualiza ou cadastra os 12 participantes do Parazão 2027.
insert into public.teams (
  id,
  name,
  abbreviation,
  competition,
  season,
  active,
  display_order
)
values
  (
    'aguia-de-maraba',
    'Águia de Marabá',
    'AGU',
    'Campeonato Paraense',
    2027,
    true,
    1
  ),
  (
    'amazonia',
    'Amazônia Independente',
    'AMZ',
    'Campeonato Paraense',
    2027,
    true,
    2
  ),
  (
    'cameta',
    'Cametá',
    'CAM',
    'Campeonato Paraense',
    2027,
    true,
    3
  ),
  (
    'capitao-poco',
    'Capitão Poço',
    'CPO',
    'Campeonato Paraense',
    2027,
    true,
    4
  ),
  (
    'castanhal',
    'Castanhal',
    'CAS',
    'Campeonato Paraense',
    2027,
    true,
    5
  ),
  (
    'izabelense',
    'Izabelense',
    'IZA',
    'Campeonato Paraense',
    2027,
    true,
    6
  ),
  (
    'paysandu',
    'Paysandu',
    'PSC',
    'Campeonato Paraense',
    2027,
    true,
    7
  ),
  (
    'remo',
    'Remo',
    'REM',
    'Campeonato Paraense',
    2027,
    true,
    8
  ),
  (
    'santa-rosa',
    'Santa Rosa',
    'SRO',
    'Campeonato Paraense',
    2027,
    true,
    9
  ),
  (
    'sao-raimundo',
    'São Raimundo',
    'SRM',
    'Campeonato Paraense',
    2027,
    true,
    10
  ),
  (
    'tuna-luso',
    'Tuna Luso Brasileira',
    'TUN',
    'Campeonato Paraense',
    2027,
    true,
    11
  ),
  (
    'urumajo',
    'Urumajó',
    'URU',
    'Campeonato Paraense',
    2027,
    true,
    12
  )
on conflict (id)
do update set
  name = excluded.name,
  abbreviation = excluded.abbreviation,
  competition = excluded.competition,
  season = excluded.season,
  active = excluded.active,
  display_order = excluded.display_order;