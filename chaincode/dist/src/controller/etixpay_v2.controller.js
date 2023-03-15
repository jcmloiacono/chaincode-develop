"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Etixpay_v2Controller = void 0;
const tslib_1 = require("tslib");
const yup = require("yup");
const decorators_1 = require("../../lib/decorators");
const ochain_controller_1 = require("../../lib/ochain-controller");
const etixpay_v2_model_1 = require("../model/etixpay_v2.model");
const token_account_1 = require("../../lib/token-account");
const token_model_1 = require("../../lib/token-model");
class Etixpay_v2Controller extends ochain_controller_1.OchainController {
    constructor(ctx) {
        super(ctx.Stub);
        this.Ctx = ctx;
    }
    init(adminList) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            yield this.Ctx.Admin.initAdmin(adminList);
            yield this.Ctx.Token.saveDeleteTransactionInfo();
            return;
        });
    }
    initializeProjectToken(token_asset) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            yield this.Ctx.Auth.checkAuthorization('TOKEN.save', 'TOKEN');
            token_asset["mintable"]["max_mint_quantity"] = token_asset["token_amount"];
            const token = yield this.Ctx.Token.save(token_asset);
            yield this.initAccount(token_asset.org_id_bonus_wallet, token_asset.user_id_bonus_wallet, token_asset.token_id, token["token_name"]);
            yield this.initAccount(token_asset.org_id_project_wallet, token_asset.user_id_project_wallet, token_asset.token_id, token["token_name"]);
            return token;
        });
    }
    isTokenAdmin(org_id, user_id) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            yield this.Ctx.Auth.checkAuthorization("ADMIN.isUserTokenAdmin", "TOKEN");
            return yield this.Ctx.Auth.isUserTokenAdmin(org_id, user_id);
        });
    }
    addTokenAdmin(org_id, user_id) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            yield this.Ctx.Auth.checkAuthorization("ADMIN.addAdmin", "TOKEN");
            return yield this.Ctx.Admin.addAdmin(org_id, user_id);
        });
    }
    removeTokenAdmin(org_id, user_id) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            yield this.Ctx.Auth.checkAuthorization("ADMIN.removeAdmin", "TOKEN");
            return yield this.Ctx.Admin.removeAdmin(org_id, user_id);
        });
    }
    getAllTokenAdmins() {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            yield this.Ctx.Auth.checkAuthorization("ADMIN.getAllAdmins", "TOKEN");
            return yield this.Ctx.Admin.getAllAdmins();
        });
    }
    getAllTokens() {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            yield this.Ctx.Auth.checkAuthorization("TOKEN.getAllTokens", "TOKEN");
            return yield this.Ctx.Token.getAllTokens();
        });
    }
    getTokenObject(token_id) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            if (!token_id) {
                throw Error("TokenID cannot be null/empty.");
            }
            const token = yield this.Ctx.Token.get(token_id);
            if (token.token_name && token.assetType && token.assetType === "otoken") {
                let token_asset;
                switch (token.token_name) {
                    case 'projecttoken':
                        token_asset = new etixpay_v2_model_1.ProjectToken(token, false, true);
                        return token_asset;
                    default:
                        throw new Error(`No token exists with ID [${token_id}]`);
                }
            }
            else {
                throw new Error(`No token exists with ID [${token_id}]`);
            }
        });
    }
    getTokenDecimals(token_id) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            const token_asset = yield this.getTokenObject(token_id);
            yield this.Ctx.Auth.checkAuthorization("TOKEN.getDecimals", "TOKEN");
            return {
                msg: `Token Id: ${token_id} has ${this.Ctx.Token.getDecimals(token_asset)} decimal places.`,
            };
        });
    }
    getTokenById(token_id) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            yield this.Ctx.Auth.checkAuthorization("TOKEN.get", "TOKEN");
            const token = yield this.getTokenObject(token_id);
            return token;
        });
    }
    getTokenHistory(tokenId) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            yield this.Ctx.Auth.checkAuthorization("TOKEN.getTokenHistory", "TOKEN");
            return yield this.Ctx.Token.history(tokenId);
        });
    }
    getTokensByName(token_name) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            yield this.Ctx.Auth.checkAuthorization("TOKEN.getTokensByName", "TOKEN");
            return yield this.Ctx.Token.getTokensByName(token_name);
        });
    }
    createAccount(org_id, user_id) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            yield this.Ctx.Auth.checkAuthorization("ACCOUNT.createAccount", "TOKEN");
            return yield this.Ctx.Account.createAccount(org_id, user_id, "fungible");
        });
    }
    initAccount(org_id, user_id, token_id, token_name) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            yield this.Ctx.Auth.checkAuthorization("ACCOUNT.createAccount", "TOKEN");
            return yield this.Ctx.Account.initializeFgAccount(org_id, user_id, token_id, token_name, 0);
        });
    }
    initializeAccount(org_id, user_id, token_id) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            yield this.Ctx.Auth.checkAuthorization("ACCOUNT.createAccount", "TOKEN");
            const tokenAsset = yield this.getTokenById(token_id);
            return yield this.Ctx.Account.initializeFgAccount(org_id, user_id, token_id, tokenAsset["token_name"], 0);
        });
    }
    associateTokenToAccount(account_id, token_id) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            yield this.Ctx.Auth.checkAuthorization("ACCOUNT.associateToken", "TOKEN");
            return yield this.Ctx.Account.associateToken(account_id, token_id);
        });
    }
    associateTokenToUser(org_id, user_id, token_id) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            yield this.Ctx.Auth.checkAuthorization("ACCOUNT.getAccountsByUser", "TOKEN", org_id, user_id);
            const accounts = yield this.Ctx.Account.getAccountsByUser(org_id, user_id);
            var account_id = "";
            accounts.forEach((element) => {
                if (element["token_id"] == "") {
                    account_id = element["account_id"];
                }
            });
            return yield this.Ctx.Account.associateToken(account_id, token_id);
        });
    }
    getAllAccounts() {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            yield this.Ctx.Auth.checkAuthorization("ACCOUNT.getAllAccounts", "TOKEN");
            return yield this.Ctx.Account.getAllAccounts();
        });
    }
    getAllAccountsByToken(token_id) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            yield this.Ctx.Auth.checkAuthorization("ACCOUNT.getAllAccounts", "TOKEN");
            return yield this.Ctx.Account.getAllAccountsByToken(token_id);
        });
    }
    getAccountsByUser(org_id, user_id) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            yield this.Ctx.Auth.checkAuthorization("ACCOUNT.getAccountsByUser", "TOKEN", org_id, user_id);
            return yield this.Ctx.Account.getAccountsByUser(org_id, user_id);
        });
    }
    getUserByAccountId(account_id) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            return yield this.Ctx.Account.getUserByAccountId(account_id);
        });
    }
    getAccount(token_id, org_id, user_id) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            const account_id = yield this.Ctx.Account.generateAccountId(token_id, org_id, user_id);
            yield this.Ctx.Auth.checkAuthorization("ACCOUNT.getAccount", "TOKEN", account_id);
            return yield this.Ctx.Account.getAccount(account_id);
        });
    }
    getAccountHistory(token_id, org_id, user_id) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            const account_id = yield this.Ctx.Account.generateAccountId(token_id, org_id, user_id);
            yield this.Ctx.Auth.checkAuthorization("ACCOUNT.history", "TOKEN", account_id);
            return yield this.Ctx.Account.history(account_id);
        });
    }
    getAccountTransactionHistory(token_id, org_id, user_id) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            const account_id = yield this.Ctx.Account.generateAccountId(token_id, org_id, user_id);
            yield this.Ctx.Auth.checkAuthorization("ACCOUNT.getAccountTransactionHistory", "TOKEN", account_id);
            return yield this.Ctx.Account.getAccountTransactionHistory(account_id, org_id, user_id.toLowerCase());
        });
    }
    getAccountTransactionHistoryWithFilters(token_id, org_id, user_id, filters) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            const account_id = yield this.Ctx.Account.generateAccountId(token_id, org_id, user_id);
            yield this.Ctx.Auth.checkAuthorization("ACCOUNT.getAccountTransactionHistoryWithFilters", "TOKEN", account_id);
            return yield this.Ctx.Account.getAccountTransactionHistoryWithFilters(account_id, org_id, user_id.toLowerCase(), filters);
        });
    }
    getSubTransactionsById(transaction_id) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            yield this.Ctx.Auth.checkAuthorization("ACCOUNT.getSubTransactionsById", "TOKEN", transaction_id);
            return yield this.Ctx.Account.getSubTransactionsById(transaction_id);
        });
    }
    getSubTransactionsByIdWithFilters(transaction_id, filters) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            yield this.Ctx.Auth.checkAuthorization("ACCOUNT.getSubTransactionsByIdWithFilters", "TOKEN", transaction_id);
            return yield this.Ctx.Account.getSubTransactionsByIdWithFilters(transaction_id, filters);
        });
    }
    getAccountBalance(token_id, org_id, user_id) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            const account_id = yield this.Ctx.Account.generateAccountId(token_id, org_id, user_id);
            yield this.Ctx.Auth.checkAuthorization("ACCOUNT.getAccountBalance", "TOKEN", account_id);
            return yield this.Ctx.Account.getAccountBalance(account_id);
        });
    }
    deleteHistoricalTransactions(time_to_expiration) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            yield this.Ctx.Auth.checkAuthorization("TRANSACTION.deleteTransactions", "TOKEN");
            return yield this.Ctx.Transaction.deleteTransactions(time_to_expiration);
        });
    }
    getTransactionById(transaction_id) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            return yield this.Ctx.Transaction.getTransactionById(transaction_id);
        });
    }
    getAccountStatus(token_id, org_id, user_id) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            const account_id = yield this.Ctx.Account.generateAccountId(token_id, org_id, user_id);
            yield this.Ctx.Auth.checkAuthorization("ACCOUNT_STATUS.get", "TOKEN", account_id);
            try {
                return yield this.Ctx.AccountStatus.getAccountStatus(account_id);
            }
            catch (err) {
                return yield this.Ctx.AccountStatus.saveAccountStatus(account_id, token_model_1.AccountStatus.ACTIVE);
            }
        });
    }
    getAccountStatusHistory(token_id, org_id, user_id) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            const account_id = yield this.Ctx.Account.generateAccountId(token_id, org_id, user_id);
            yield this.Ctx.Auth.checkAuthorization("ACCOUNT_STATUS.history", "TOKEN", account_id);
            const status_id = yield this.Ctx.AccountStatus.generateAccountStatusId(account_id);
            return yield this.Ctx.AccountStatus.history(status_id);
        });
    }
    activateAccount(token_id, org_id, user_id) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            yield this.Ctx.Auth.checkAuthorization("ACCOUNT_STATUS.activateAccount", "TOKEN");
            const account_id = yield this.Ctx.Account.generateAccountId(token_id, org_id, user_id);
            return yield this.Ctx.Account.activateAccount(account_id);
        });
    }
    suspendAccount(token_id, org_id, user_id) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            yield this.Ctx.Auth.checkAuthorization("ACCOUNT_STATUS.suspendAccount", "TOKEN");
            const account_id = yield this.Ctx.Account.generateAccountId(token_id, org_id, user_id);
            return yield this.Ctx.Account.suspendAccount(account_id);
        });
    }
    deleteAccount(token_id, org_id, user_id) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            yield this.Ctx.Auth.checkAuthorization("ACCOUNT_STATUS.deleteAccount", "TOKEN");
            const account_id = yield this.Ctx.Account.generateAccountId(token_id, org_id, user_id);
            return yield this.Ctx.Account.deleteAccount(account_id);
        });
    }
    issueTokens(token_id, quantity) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            const token_asset = yield this.getTokenObject(token_id);
            const account_id = yield this.Ctx.Account.generateAccountId(token_id, token_asset["org_id_project_wallet"], token_asset["user_id_project_wallet"]);
            if (token_asset["token_category"] == "QUOTA") {
                return yield this.Ctx.Token.mint(token_asset["token_amount"], token_asset, account_id);
            }
            else {
                return yield this.Ctx.Token.mint(quantity, token_asset, account_id);
            }
        });
    }
    getTotalMintedTokens(token_id) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            const token_asset = yield this.getTokenObject(token_id);
            yield this.Ctx.Auth.checkAuthorization("TOKEN.getTotalMintedTokens", "TOKEN");
            const totalMintedTokens = yield this.Ctx.Token.getTotalMintedTokens(token_asset);
            return {
                msg: `Total minted token for Token Id: ${token_id} is ${totalMintedTokens} tokens.`,
                quantity: totalMintedTokens,
            };
        });
    }
    getNetTokens(token_id) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            const token_asset = yield this.getTokenObject(token_id);
            yield this.Ctx.Auth.checkAuthorization("TOKEN.getNetTokens", "TOKEN");
            const netTokens = yield this.Ctx.Token.getNetTokens(token_asset);
            return {
                msg: `Net supply of token for Token Id: ${token_id} is ${netTokens} tokens.`,
                quantity: netTokens,
            };
        });
    }
    multipleAtomicTransfers(atomic_transactions) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            const accounts = {};
            const res = [];
            for (const s in atomic_transactions) {
                const t = atomic_transactions[s];
                const token_id = t["token_id"];
                const from_user_id = t["from_user_id"];
                const from_org_id = t["from_org_id"];
                const to_user_id = t["to_user_id"];
                const to_org_id = t["to_org_id"];
                const token_asset = yield this.getTokenById(t["token_id"]);
                let fromAccount;
                try {
                    fromAccount = yield this.getAccount(token_id, from_org_id, from_user_id);
                }
                catch (e) {
                    fromAccount = yield this.Ctx.Account.initializeFgAccount(from_org_id, from_user_id, token_id, token_asset["token_name"], 0);
                }
                if (!(fromAccount["account_id"] in accounts)) {
                    accounts[fromAccount["account_id"]] = fromAccount;
                }
                t["from_account_id"] = fromAccount["account_id"];
                let toAccount;
                try {
                    toAccount = yield this.getAccount(token_id, to_org_id, to_user_id);
                }
                catch (e) {
                    toAccount = yield this.Ctx.Account.initializeFgAccount(to_org_id, to_user_id, token_id, token_asset["token_name"], 0);
                }
                if (!(toAccount["account_id"] in accounts)) {
                    accounts[toAccount["account_id"]] = toAccount;
                }
                t["to_account_id"] = toAccount["account_id"];
            }
            for (const s in atomic_transactions) {
                const t = atomic_transactions[s];
                const token_asset = yield this.getTokenById(t["token_id"]);
                const from_account_id = t["from_account_id"];
                const to_account_id = t["to_account_id"];
                const res_t = yield this.Ctx.Token.createSingleTransaction(accounts[from_account_id], accounts[to_account_id], t["quantity"], token_asset, +s);
                res.push(res_t);
                accounts[from_account_id]["balance"] -= t["quantity"];
                accounts[to_account_id]["balance"] += t["quantity"];
            }
            for (const a in accounts) {
                const acc = accounts[a];
                try {
                    yield this.getAccount(acc["token_id"], acc["org_id"], acc["user_id"]);
                    yield this.Ctx.Account.update(acc);
                }
                catch (e) {
                    yield this.Ctx.Account.initializeFgAccount(acc["org_id"], acc["user_id"], acc["token_id"], acc["token_name"], acc["balance"]);
                }
            }
            return { "success": true, "transactions": res };
        });
    }
    transferTokens(token_id, from_org_id, from_user_id, to_org_id, to_user_id, quantity) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            const tokenAsset = yield this.getTokenById(token_id);
            try {
                const accountBalance = yield this.getAccountBalance(token_id, from_org_id, from_user_id);
                if (+accountBalance["user_balance"] < quantity) {
                    throw Error();
                }
            }
            catch (e) {
                throw Error("Sender account has no sufficient balance to transfers");
            }
            const fromAccount = yield this.getAccount(token_id, from_org_id, from_user_id);
            let toAccount;
            try {
                toAccount = yield this.getAccount(token_id, to_org_id, to_user_id);
                return yield this.Ctx.Token.transfer(fromAccount["account_id"], toAccount["account_id"], quantity, tokenAsset);
            }
            catch (e) {
                toAccount = yield this.Ctx.Account.initializeFgAccount(to_org_id, to_user_id, token_id, tokenAsset["token_name"], quantity);
                return yield this.Ctx.Token.singleTrasnferFrom(fromAccount['account_id'], toAccount, quantity, tokenAsset);
            }
        });
    }
    transferTokensFromProjectWallet(token_id, to_org_id, to_user_id, quantity) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            const tokenAsset = yield this.getTokenById(token_id);
            const from_org_id = tokenAsset["org_id_project_wallet"];
            const from_user_id = tokenAsset["user_id_project_wallet"];
            try {
                const accountBalance = yield this.getAccountBalance(token_id, from_org_id, from_user_id);
                if (+accountBalance["user_balance"] < quantity) {
                    throw Error();
                }
            }
            catch (e) {
                throw Error("Sender account has no sufficient balance to transfers");
            }
            const fromAccount = yield this.getAccount(token_id, from_org_id, from_user_id);
            let toAccount;
            try {
                toAccount = yield this.getAccount(token_id, to_org_id, to_user_id);
                return yield this.Ctx.Token.transfer(fromAccount["account_id"], toAccount["account_id"], quantity, tokenAsset);
            }
            catch (e) {
                toAccount = yield this.Ctx.Account.initializeFgAccount(to_org_id, to_user_id, token_id, tokenAsset["token_name"], quantity);
                return yield this.Ctx.Token.singleTrasnferFrom(fromAccount['account_id'], toAccount, quantity, tokenAsset);
            }
        });
    }
    transferTokensFromBonusWallet(token_id, to_org_id, to_user_id, quantity) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            const tokenAsset = yield this.getTokenById(token_id);
            const from_org_id = tokenAsset["org_id_bonus_wallet"];
            const from_user_id = tokenAsset["user_id_bonus_wallet"];
            try {
                const accountBalance = yield this.getAccountBalance(token_id, from_org_id, from_user_id);
                if (+accountBalance["user_balance"] < quantity) {
                    throw Error();
                }
            }
            catch (e) {
                throw Error("Sender account has no sufficient balance to transfers");
            }
            const fromAccount = yield this.getAccount(token_id, from_org_id, from_user_id);
            let toAccount;
            try {
                toAccount = yield this.getAccount(token_id, to_org_id, to_user_id);
                return yield this.Ctx.Token.transfer(fromAccount["account_id"], toAccount["account_id"], quantity, tokenAsset);
            }
            catch (e) {
                toAccount = yield this.Ctx.Account.initializeFgAccount(to_org_id, to_user_id, token_id, tokenAsset["token_name"], quantity);
                return yield this.Ctx.Token.singleTrasnferFrom(fromAccount['account_id'], toAccount, quantity, tokenAsset);
            }
        });
    }
    distributeBonus(token_id, quantity, transaction) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            for (const t in transaction) {
                const to_org_id = t["to_org_id"];
                const to_user_id = t["to_user_id"];
                const amount = +t["amount"];
                yield this.transferTokensFromBonusWallet(token_id, to_org_id, to_user_id, amount);
            }
            return { "success": true, "msg": `Succesfully distributed ${quantity} tokens` };
        });
    }
    bulkTransferTokens(token_id, flow) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            const token_asset = yield this.getTokenObject(token_id);
            return yield this.Ctx.Token.bulkTransfer(flow, token_asset);
        });
    }
    initializeExchangePoolUser(org_id, user_id) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            yield this.Ctx.Auth.checkAuthorization("TOKEN_CONVERSION.initializeExchangePoolUser", "TOKEN");
            return yield this.Ctx.TokenConvertor.initializeExchangePoolUser(org_id, user_id);
        });
    }
    createExchangePoolAccounts(token_ids) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            yield this.Ctx.Auth.checkAuthorization("TOKEN_CONVERSION.initializeExchangePoolUser", "TOKEN");
            return yield this.Ctx.TokenConvertor.createExchangePoolAccounts(token_ids);
        });
    }
    getConversionRate(from_token_id, to_token_id) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            yield this.Ctx.Auth.checkAuthorization("TOKEN_CONVERSION.getConversionRate", "TOKEN");
            const conversion_rate_id = yield this.Ctx.TokenConversionRate.getConversionRateId(from_token_id, to_token_id);
            return yield this.Ctx.TokenConversionRate.get(conversion_rate_id);
        });
    }
    addConversionRate(from_token_id, to_token_id, token_conversion_rate) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            yield this.Ctx.Auth.checkAuthorization("TOKEN_CONVERSION.addConversionRate", "TOKEN");
            return yield this.Ctx.TokenConvertor.addConversionToken(from_token_id, to_token_id, token_conversion_rate);
        });
    }
    updateConversionRate(from_token_id, to_token_id, token_conversion_rate) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            yield this.Ctx.Auth.checkAuthorization("TOKEN_CONVERSION.updateConversionRate", "TOKEN");
            return yield this.Ctx.TokenConvertor.updateTokenConversionRate(from_token_id, to_token_id, token_conversion_rate);
        });
    }
    mintWithFundingExchangePool(token_id, token_quantity, percentage_token_to_exchange_pool) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            return yield this.Ctx.TokenConvertor.mintWithFundingExchangePool(token_id, token_quantity, percentage_token_to_exchange_pool);
        });
    }
    tokenConversion(from_token_id, to_token_id, to_org_id, to_user_id, token_quantity) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            yield this.Ctx.Auth.checkAuthorization("TOKEN_CONVERSION.tokenConversion", "TOKEN");
            return yield this.Ctx.TokenConvertor.tokenConversion(from_token_id, to_token_id, to_org_id, to_user_id, token_quantity);
        });
    }
    getConversionHistory(token_id, org_id, user_id) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            const account_id = yield this.Ctx.Account.generateAccountId(token_id, org_id, user_id);
            yield this.Ctx.Auth.checkAuthorization("ACCOUNT.getConversionHistory", "TOKEN", account_id);
            return yield this.Ctx.Account.getTokenConversionHistory(account_id, org_id, user_id);
        });
    }
    getConversionRateHistory(from_token_id, to_token_id) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            const conversion_rate_id = yield this.Ctx.TokenConversionRate.getConversionRateId(from_token_id, to_token_id);
            yield this.Ctx.Auth.checkAuthorization("TOKEN_CONVERSION.getConversionRateHistory", "TOKEN");
            return yield this.Ctx.TokenConversionRate.history(conversion_rate_id);
        });
    }
    getExchangePoolUser() {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            yield this.Ctx.Auth.checkAuthorization("TOKEN_CONVERSION.getExchangePoolUser", "TOKEN");
            return yield this.Ctx.TokenConvertor.getExchangePoolUser();
        });
    }
    executeQuery(query) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            const result = yield this.query(query);
            return result;
        });
    }
}
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.array().of(yup.object()).nullable()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [Array]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "init", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(etixpay_v2_model_1.ProjectToken),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [etixpay_v2_model_1.ProjectToken]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "initializeProjectToken", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string(), yup.string()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String, String]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "isTokenAdmin", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string(), yup.string()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String, String]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "addTokenAdmin", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string(), yup.string()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String, String]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "removeTokenAdmin", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", []),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "getAllTokenAdmins", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", []),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "getAllTokens", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "getTokenDecimals", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "getTokenById", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "getTokenHistory", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "getTokensByName", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string(), yup.string(), yup.string()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String, String]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "createAccount", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string(), yup.string(), yup.string()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String, String, String, String]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "initAccount", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string(), yup.string(), yup.string()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String, String, String]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "initializeAccount", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string(), yup.string()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String, String]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "associateTokenToAccount", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string(), yup.string(), yup.string()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String, String, String]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "associateTokenToUser", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", []),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "getAllAccounts", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "getAllAccountsByToken", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string(), yup.string()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String, String]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "getAccountsByUser", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "getUserByAccountId", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string(), yup.string(), yup.string()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String, String, String]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "getAccount", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string(), yup.string(), yup.string()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String, String, String]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "getAccountHistory", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string(), yup.string(), yup.string()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String, String, String]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "getAccountTransactionHistory", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string(), yup.string(), yup.string(), yup.object().nullable()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String, String, String, token_account_1.Filters]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "getAccountTransactionHistoryWithFilters", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "getSubTransactionsById", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string(), yup.object().nullable()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String, token_account_1.SubTransactionFilters]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "getSubTransactionsByIdWithFilters", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string(), yup.string(), yup.string()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String, String, String]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "getAccountBalance", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.date()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [Date]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "deleteHistoricalTransactions", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "getTransactionById", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string(), yup.string(), yup.string()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String, String, String]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "getAccountStatus", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string(), yup.string(), yup.string()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String, String, String]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "getAccountStatusHistory", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string(), yup.string(), yup.string()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String, String, String]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "activateAccount", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string(), yup.string(), yup.string()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String, String, String]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "suspendAccount", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string(), yup.string(), yup.string()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String, String, String]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "deleteAccount", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string(), yup.number().positive()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String, Number]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "issueTokens", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "getTotalMintedTokens", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "getNetTokens", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.array().of(yup.object())),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [Array]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "multipleAtomicTransfers", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string(), yup.string(), yup.string(), yup.string(), yup.string(), yup.number()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String, String, String, String, String, Number]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "transferTokens", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string(), yup.string(), yup.string(), yup.number()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String, String, String, Number]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "transferTokensFromProjectWallet", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string(), yup.string(), yup.string(), yup.number()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String, String, String, Number]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "transferTokensFromBonusWallet", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string(), yup.number(), yup.array()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String, Number, Object]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "distributeBonus", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string(), yup.array().of(yup.object())),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String, Array]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "bulkTransferTokens", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string(), yup.string()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String, String]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "initializeExchangePoolUser", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.array().of(yup.string())),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [Array]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "createExchangePoolAccounts", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string(), yup.string()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String, String]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "getConversionRate", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string(), yup.string(), yup.number()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String, String, Number]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "addConversionRate", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string(), yup.string(), yup.number()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String, String, Number]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "updateConversionRate", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string(), yup.number(), yup.number()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String, Number, Number]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "mintWithFundingExchangePool", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string(), yup.string(), yup.string(), yup.string(), yup.number()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String, String, String, String, Number]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "tokenConversion", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string(), yup.string(), yup.string()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String, String, String]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "getConversionHistory", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string(), yup.string()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String, String]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "getConversionRateHistory", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", []),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "getExchangePoolUser", null);
tslib_1.__decorate([
    (0, decorators_1.Validator)(yup.string()),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", [String]),
    tslib_1.__metadata("design:returntype", Promise)
], Etixpay_v2Controller.prototype, "executeQuery", null);
exports.Etixpay_v2Controller = Etixpay_v2Controller;
//# sourceMappingURL=etixpay_v2.controller.js.map