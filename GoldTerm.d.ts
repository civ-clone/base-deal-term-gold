import Player from '@civ-clone/core-player/Player';
import Term from '@civ-clone/core-deal/Term';
/** An amount of gold, paid as the deal is made. */
export declare class GoldTerm extends Term {
  private _amount;
  constructor(from: Player, to: Player, amount: number);
  amount(): number;
}
export default GoldTerm;
