import Deal from '@civ-clone/core-deal/Deal';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Gold from '@civ-clone/base-city-yield-gold/Gold';
import GoldTerm from '../GoldTerm';
import Player from '@civ-clone/core-player/Player';
import PlayerTreasury from '@civ-clone/core-treasury/PlayerTreasury';
import TermInRules from '@civ-clone/core-deal/Rules/TermInRules';
import { carryOut } from '@civ-clone/core-deal/carryOut';
import { checkDeal } from '@civ-clone/core-deal/settle';
import { choicesOf } from '@civ-clone/core-deal/terms';
import { expect } from 'chai';
import register from '../registerRules';

const setUp = (...gold: (number | null)[]) => {
  const game = new Game(),
    players = gold.map((amount) => {
      const player = new Player(game.rules);

      if (amount !== null) {
        const treasury = new PlayerTreasury(
          player,
          Gold,
          game.cityBuilds,
          game.rules
        );

        treasury.set(amount);
        game.playerTreasuries.register(treasury);
      }

      return player;
    }),
    [a, b] = players;

  register(game);
  game.rules.register(new TermInRules(new Effect((): boolean => true)));

  return {
    a,
    b,
    game,
    gold: () =>
      [a, b].map((player) =>
        game.playerTreasuries.getByPlayerAndType(player, Gold).value()
      ),
    valid: (amount: number): boolean =>
      checkDeal(new Deal(a, b, new GoldTerm(a, b, amount)), game.rules) ===
      null,
  };
};

describe('GoldTerm', (): void => {
  it('moves the amount from one treasury to the other', async (): Promise<void> => {
    const { a, b, game, gold } = setUp(100, 20);

    await carryOut(new Deal(b, a, new GoldTerm(a, b, 30)), game.rules);

    expect(gold()).eql([70, 50]);
  });

  it('can be all its giver has, and no more', (): void => {
    const { valid } = setUp(100, 0);

    expect(valid(100)).true;
    expect(valid(101)).false;
  });

  it('is a whole amount, of at least 1', (): void => {
    const { valid } = setUp(100, 0);

    [0, -5, 1.5, NaN, Infinity].forEach(
      (amount) => expect(valid(amount)).false
    );
    expect(valid(1)).true;
  });

  it('is offered as all its giver has, or not at all with none', (): void => {
    const { a, b, game } = setUp(100, 0);

    expect(
      choicesOf(a, b, GoldTerm, game.rules).map((term) =>
        (term as GoldTerm).amount()
      )
    ).eql([100]);
    expect(choicesOf(b, a, GoldTerm, game.rules)).eql([]);
  });

  it('can’t be given by, or to, a player who keeps no gold', (): void => {
    [setUp(null, 50), setUp(50, null)].forEach(({ a, b, game, valid }) => {
      expect(valid(10)).false;
      expect(choicesOf(a, b, GoldTerm, game.rules)).eql([]);
    });
  });

  it('is known to a saved game', (): void => {
    expect(setUp(0, 0).game.classes.get('GoldTerm')).equal(GoldTerm);
  });
});
