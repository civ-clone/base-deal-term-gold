"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GoldTerm = void 0;
const Term_1 = require("@civ-clone/core-deal/Term");
/** An amount of gold, paid as the deal is made. */
class GoldTerm extends Term_1.default {
    constructor(from, to, amount) {
        super(from, to);
        this._amount = amount;
        this.addKey('amount');
    }
    amount() {
        return this._amount;
    }
}
exports.GoldTerm = GoldTerm;
exports.default = GoldTerm;
//# sourceMappingURL=GoldTerm.js.map