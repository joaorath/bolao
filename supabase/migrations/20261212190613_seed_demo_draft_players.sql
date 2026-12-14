begin;

with demo_players as (
  select
    number,

    'demo-player-' ||
      lpad(
        number::text,
        2,
        '0'
      )
      as external_id,

    'Jogador Demo ' ||
      lpad(
        number::text,
        2,
        '0'
      )
      as player_name,

    (
      array[
        'Águia de Marabá',
        'Amazônia Independente',
        'Cametá',
        'Capitão Poço',
        'Castanhal',
        'Izabelense',
        'Paysandu',
        'Remo',
        'Santa Rosa',
        'São Raimundo',
        'Tuna Luso Brasileira',
        'Urumajó'
      ]
    )[
      (
        (
          number - 1
        ) % 12
      ) + 1
    ]
      as club_name,

    case
      when number between 1 and 4
        then 'GOALKEEPER'

      when number between 5 and 12
        then 'DEFENDER'

      when number between 13 and 20
        then 'MIDFIELDER'

      else 'FORWARD'
    end
      as player_position,

    (
      64 +
      (
        (
          number * 7
        ) % 25
      )
    )::smallint
      as player_overall,

    (
      date '1991-01-01' +
      (
        (
          number * 197
        ) % 4000
      )
    )
      as player_birth_date

  from generate_series(
    1,
    28
  ) as generated_player(
    number
  )
)

insert into public.draft_players (
  external_id,
  name,
  club_name,
  birth_date,
  position,
  overall,
  photo_url,
  source,
  active
)
select
  demo_player.external_id,
  demo_player.player_name,
  demo_player.club_name,
  demo_player.player_birth_date,
  demo_player.player_position,
  demo_player.player_overall,
  null,
  'DEMO',
  true
from demo_players
  as demo_player

on conflict (
  external_id
)
where external_id
  is not null

do update set
  name = excluded.name,
  club_name = excluded.club_name,
  birth_date = excluded.birth_date,
  position = excluded.position,
  overall = excluded.overall,
  photo_url = excluded.photo_url,
  source = excluded.source,
  active = excluded.active;

commit;