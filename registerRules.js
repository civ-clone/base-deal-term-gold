"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Gold_1 = require("@civ-clone/base-city-yield-gold/Gold");
const TermCarriedOut_1 = require("@civ-clone/core-deal/Rules/TermCarriedOut");
const TermChoices_1 = require("@civ-clone/core-deal/Rules/TermChoices");
const TermValid_1 = require("@civ-clone/core-deal/Rules/TermValid");
const criteria_1 = require("@civ-clone/core-deal/criteria");
const GoldTerm_1 = require("./GoldTerm");
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
/** Gold as a term in `game`: how much may be put down, and paying it. */
const register = (game) => {
    game.classes.register(GoldTerm_1.default);
    // None, for a player who keeps no gold (`getByPlayerAndType` throws).
    const treasuryOf = (player) => game.playerTreasuries
        .getByPlayer(player)
        .find((treasury) => treasury.yield() === Gold_1.default);
    game.rules.register(new TermChoices_1.default('base-deal-term-gold:choices', (0, criteria_1.choosing)(GoldTerm_1.default), new Effect_1.default((from, to) => {
        var _a, _b;
        const all = Math.floor((_b = (_a = treasuryOf(from)) === null || _a === void 0 ? void 0 : _a.value()) !== null && _b !== void 0 ? _b : 0);
        return all > 0 && treasuryOf(to) !== undefined
            ? [new GoldTerm_1.default(from, to, all)]
            : [];
    })), new TermValid_1.default('base-deal-term-gold:valid', (0, criteria_1.termIs)(GoldTerm_1.default), new Effect_1.default((term) => {
        var _a, _b;
        const amount = term.amount();
        return (Number.isInteger(amount) &&
            amount > 0 &&
            amount <= ((_b = (_a = treasuryOf(term.from())) === null || _a === void 0 ? void 0 : _a.value()) !== null && _b !== void 0 ? _b : 0) &&
            treasuryOf(term.to()) !== undefined);
    })), new TermCarriedOut_1.default('base-deal-term-gold:carried-out', (0, criteria_1.termIs)(GoldTerm_1.default), new Effect_1.default((term) => {
        const amount = term.amount();
        game.playerTreasuries
            .getByPlayerAndType(term.from(), Gold_1.default)
            .subtract(amount);
        game.playerTreasuries.getByPlayerAndType(term.to(), Gold_1.default).add(amount);
    })));
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(defaultGame_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map