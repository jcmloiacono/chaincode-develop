"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.singleTransaction = exports.ProjectToken = void 0;
const tslib_1 = require("tslib");
const yup = require("yup");
const decorators_1 = require("../../lib/decorators");
const ochain_model_1 = require("../../lib/ochain-model");
let ProjectToken = class ProjectToken extends ochain_model_1.OchainModel {
    constructor() {
        super(...arguments);
        this.assetType = "otoken";
    }
};
tslib_1.__decorate([
    (0, decorators_1.Mandatory)(),
    (0, decorators_1.Validate)(yup
        .string()
        .required()
        .matches(/^[A-Za-z0-9][A-Za-z0-9_-]*$/)
        .max(16)),
    tslib_1.__metadata("design:type", String)
], ProjectToken.prototype, "token_id", void 0);
tslib_1.__decorate([
    (0, decorators_1.ReadOnly)("projecttoken"),
    tslib_1.__metadata("design:type", String)
], ProjectToken.prototype, "token_name", void 0);
tslib_1.__decorate([
    (0, decorators_1.Validate)(yup.string().trim().max(256)),
    tslib_1.__metadata("design:type", String)
], ProjectToken.prototype, "token_desc", void 0);
tslib_1.__decorate([
    (0, decorators_1.ReadOnly)("ttf+"),
    tslib_1.__metadata("design:type", String)
], ProjectToken.prototype, "token_standard", void 0);
tslib_1.__decorate([
    (0, decorators_1.ReadOnly)("fungible"),
    tslib_1.__metadata("design:type", String)
], ProjectToken.prototype, "token_type", void 0);
tslib_1.__decorate([
    (0, decorators_1.ReadOnly)("fractional"),
    tslib_1.__metadata("design:type", String)
], ProjectToken.prototype, "token_unit", void 0);
tslib_1.__decorate([
    (0, decorators_1.ReadOnly)(["divisible", "mintable", "transferable"]),
    tslib_1.__metadata("design:type", Array)
], ProjectToken.prototype, "behaviors", void 0);
tslib_1.__decorate([
    (0, decorators_1.ReadOnly)({ max_mint_quantity: 0 }),
    tslib_1.__metadata("design:type", Object)
], ProjectToken.prototype, "mintable", void 0);
tslib_1.__decorate([
    (0, decorators_1.ReadOnly)({ decimal: 8 }),
    tslib_1.__metadata("design:type", Object)
], ProjectToken.prototype, "divisible", void 0);
tslib_1.__decorate([
    (0, decorators_1.Validate)(yup.string()),
    tslib_1.__metadata("design:type", String)
], ProjectToken.prototype, "token_category", void 0);
tslib_1.__decorate([
    (0, decorators_1.Validate)(yup.string()),
    tslib_1.__metadata("design:type", String)
], ProjectToken.prototype, "initial_token", void 0);
tslib_1.__decorate([
    (0, decorators_1.Validate)(yup.string()),
    tslib_1.__metadata("design:type", String)
], ProjectToken.prototype, "currency", void 0);
tslib_1.__decorate([
    (0, decorators_1.Validate)(yup.number()),
    tslib_1.__metadata("design:type", Number)
], ProjectToken.prototype, "token_value", void 0);
tslib_1.__decorate([
    (0, decorators_1.Validate)(yup.number()),
    tslib_1.__metadata("design:type", Number)
], ProjectToken.prototype, "token_amount", void 0);
tslib_1.__decorate([
    (0, decorators_1.Validate)(yup.boolean()),
    tslib_1.__metadata("design:type", Boolean)
], ProjectToken.prototype, "guarantee", void 0);
tslib_1.__decorate([
    (0, decorators_1.Validate)(yup.number()),
    tslib_1.__metadata("design:type", Number)
], ProjectToken.prototype, "revenue_sharing", void 0);
tslib_1.__decorate([
    (0, decorators_1.Validate)(yup.date()),
    tslib_1.__metadata("design:type", Date)
], ProjectToken.prototype, "ito_start", void 0);
tslib_1.__decorate([
    (0, decorators_1.Validate)(yup.date()),
    tslib_1.__metadata("design:type", Date)
], ProjectToken.prototype, "ito_end", void 0);
tslib_1.__decorate([
    (0, decorators_1.Validate)(yup.boolean()),
    tslib_1.__metadata("design:type", Boolean)
], ProjectToken.prototype, "sharing_rules", void 0);
tslib_1.__decorate([
    (0, decorators_1.Validate)(yup.boolean()),
    tslib_1.__metadata("design:type", Boolean)
], ProjectToken.prototype, "referred", void 0);
tslib_1.__decorate([
    (0, decorators_1.Validate)(yup.boolean()),
    tslib_1.__metadata("design:type", Boolean)
], ProjectToken.prototype, "refund_fund", void 0);
tslib_1.__decorate([
    (0, decorators_1.Validate)(yup.date()),
    tslib_1.__metadata("design:type", Date)
], ProjectToken.prototype, "sending_date", void 0);
tslib_1.__decorate([
    (0, decorators_1.Validate)(yup.date()),
    tslib_1.__metadata("design:type", Date)
], ProjectToken.prototype, "refunding_date", void 0);
tslib_1.__decorate([
    (0, decorators_1.Validate)(yup.string()),
    tslib_1.__metadata("design:type", String)
], ProjectToken.prototype, "org_id_project_wallet", void 0);
tslib_1.__decorate([
    (0, decorators_1.Validate)(yup.string()),
    tslib_1.__metadata("design:type", String)
], ProjectToken.prototype, "user_id_project_wallet", void 0);
tslib_1.__decorate([
    (0, decorators_1.Validate)(yup.string()),
    tslib_1.__metadata("design:type", String)
], ProjectToken.prototype, "org_id_bonus_wallet", void 0);
tslib_1.__decorate([
    (0, decorators_1.Validate)(yup.string()),
    tslib_1.__metadata("design:type", String)
], ProjectToken.prototype, "user_id_bonus_wallet", void 0);
ProjectToken = tslib_1.__decorate([
    (0, decorators_1.Id)("token_id")
], ProjectToken);
exports.ProjectToken = ProjectToken;
class singleTransaction {
}
exports.singleTransaction = singleTransaction;
//# sourceMappingURL=etixpay_v2.model.js.map