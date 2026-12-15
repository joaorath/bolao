begin;

/*
 * Estas funções são internas.
 * Elas continuam podendo ser chamadas pelas
 * funções security definer do leilão, mas não
 * diretamente pelo usuário via API.
 */
revoke execute
on function public.activate_next_draft_lot(
  uuid
)
from authenticated;

revoke execute
on function public.draft_lot_should_close(
  uuid,
  uuid
)
from authenticated;

revoke execute
on function public.auto_place_draft_bot_player(
  uuid,
  uuid,
  uuid
)
from authenticated;

revoke execute
on function public.draft_member_open_player_slots(
  uuid,
  uuid,
  uuid
)
from authenticated;

revoke execute
on function public.draft_player_can_play(
  uuid,
  text
)
from authenticated;

revoke execute
on function public.draft_expected_lineup_role(
  text,
  integer
)
from authenticated;

/*
 * Funções que o frontend realmente utiliza.
 */
grant execute
on function public.place_draft_bid(
  uuid,
  uuid,
  integer
)
to authenticated;

grant execute
on function public.pass_draft_lot(
  uuid,
  uuid
)
to authenticated;

grant execute
on function public.set_draft_lineup_slot(
  uuid,
  uuid,
  smallint
)
to authenticated;

grant execute
on function public.process_draft_auction_tick(
  uuid
)
to authenticated;

commit;