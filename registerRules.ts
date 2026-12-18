import Effect from '@civ-clone/core-rule/Effect';
import Gold from '@civ-clone/base-city-yield-gold/Gold';
import Player from '@civ-clone/core-player/Player';
import PlayerTreasury from '@civ-clone/core-treasury/PlayerTreasury';
import Term from '@civ-clone/core-deal/Term';
import TermCarriedOut from '@civ-clone/core-deal/Rules/TermCarriedOut';
import TermChoices from '@civ-clone/core-deal/Rules/TermChoices';
import TermValid from '@civ-clone/core-deal/Rules/TermValid';
import { choosing, termIs } from '@civ-clone/core-deal/criteria';
import Game from '@civ-clone/core-game/Game';
import GoldTerm from './GoldTerm';
import { defaultGame } from '@civ-clone/core-game/defaultGame';

/** Gold as a term in `game`: how much may be put down, and paying it. */
export const register = (game: Game): void => {
  game.classes.register(GoldTerm);

  // None, for a player who keeps no gold (`getByPlayerAndType` throws).
  const treasuryOf = (player: Player): PlayerTreasury | undefined =>
    game.playerTreasuries
      .getByPlayer(player)
      .find((treasury) => treasury.yield() === Gold);

  game.rules.register(
    new TermChoices(
      'base-deal-term-gold:choices',
      choosing(GoldTerm),
      new Effect((from: Player, to: Player): Term[] => {
        const all = Math.floor(treasuryOf(from)?.value() ?? 0);

        return all > 0 && treasuryOf(to) !== undefined
          ? [new GoldTerm(from, to, all)]
          : [];
      })
    ),
    new TermValid(
      'base-deal-term-gold:valid',
      termIs(GoldTerm),
      new Effect((term: Term): boolean => {
        const amount = (term as GoldTerm).amount();

        return (
          Number.isInteger(amount) &&
          amount > 0 &&
          amount <= (treasuryOf(term.from())?.value() ?? 0) &&
          treasuryOf(term.to()) !== undefined
        );
      })
    ),
    new TermCarriedOut(
      'base-deal-term-gold:carried-out',
      termIs(GoldTerm),
      new Effect((term: Term): void => {
        const amount = (term as GoldTerm).amount();

        game.playerTreasuries
          .getByPlayerAndType(term.from(), Gold)
          .subtract(amount);
        game.playerTreasuries.getByPlayerAndType(term.to(), Gold).add(amount);
      })
    )
  );
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
