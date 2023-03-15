  /**
   *
   * Copyright (c) 2022, Oracle and/or its affiliates. All rights reserved.
   *
   */
  import * as yup from "yup";
  import * as crypto from "crypto";
  import { Validator } from "../../lib/decorators";
  import { OchainController } from "../../lib/ochain-controller";
  import { ProjectToken, singleTransaction } from "../model/etixpay_v2.model";
  import { Context } from "../../lib/ochain-transaction-context";
  import { OchainModel } from "../../lib/ochain-model";
  import { Filters, SubTransactionFilters } from "../../lib/token-account";
  import { TokenAdminAsset } from "../../lib/token-admin";
  import { AccountStatus, FungibleAccount, FungibleAccountRegistry } from "../../lib/token-model";
  import { TOKEN_ASSET_TYPE } from "../../lib/constants";
import { copyFileSync } from "fs";

  export class Etixpay_v2Controller extends OchainController {
    private Ctx: Context;

    constructor(ctx: Context) {
      super(ctx.Stub);
      this.Ctx = ctx;
    }

    /**
     * Function 'init' can be extended to include other parameters as shown in below examples:
     * Example 1:
     *   @Validator(yup.array().of(yup.object()))
     *   public async init(adminList: TokenAdminAsset[]) {
     *
     * Example 2:
     *   @Validator(yup.array().of(yup.object()), yup.string(), yup.string())
     *   public async init(adminList: TokenAdminAsset[], initStr: string, org_id: string) {
     *
     * Note - On adding/deleting a parameter in Function, please update the @Validator decorator accordingly.
     */
    @Validator(yup.array().of(yup.object()).nullable())
    public async init(adminList: TokenAdminAsset[]) {
      await this.Ctx.Admin.initAdmin(adminList);
      await this.Ctx.Token.saveDeleteTransactionInfo();
      return;
    }

    //-----------------------------------------------------------------------------
    //ProjectToken
    //-----------------------------------------------------------------------------

    @Validator(ProjectToken)
    public async initializeProjectToken(token_asset: ProjectToken) {
      await this.Ctx.Auth.checkAuthorization('TOKEN.save', 'TOKEN');
      token_asset["mintable"]["max_mint_quantity"] = token_asset["token_amount"]
      const token = await this.Ctx.Token.save(token_asset)
      await this.initAccount(token_asset.org_id_bonus_wallet, token_asset.user_id_bonus_wallet, token_asset.token_id, token["token_name"]);
      await this.initAccount(token_asset.org_id_project_wallet, token_asset.user_id_project_wallet, token_asset.token_id, token["token_name"]);
      return token
    }

    /*
    @Validator(ProjectToken)
    public async updateProjectToken(token_asset: ProjectToken) {
      await this.Ctx.Auth.checkAuthorization('TOKEN.update', 'TOKEN');
      return await this.Ctx.Token.update(token_asset);
    }
    */
    //-----------------------------------------------------------------------------
    //Token Setup
    //-----------------------------------------------------------------------------

    @Validator(yup.string(), yup.string())
    public async isTokenAdmin(org_id: string, user_id: string) {
      await this.Ctx.Auth.checkAuthorization("ADMIN.isUserTokenAdmin", "TOKEN");
      return await this.Ctx.Auth.isUserTokenAdmin(org_id, user_id);
    }

    @Validator(yup.string(), yup.string())
    public async addTokenAdmin(org_id: string, user_id: string) {
      await this.Ctx.Auth.checkAuthorization("ADMIN.addAdmin", "TOKEN");
      return await this.Ctx.Admin.addAdmin(org_id, user_id);
    }

    @Validator(yup.string(), yup.string())
    public async removeTokenAdmin(org_id: string, user_id: string) {
      await this.Ctx.Auth.checkAuthorization("ADMIN.removeAdmin", "TOKEN");
      return await this.Ctx.Admin.removeAdmin(org_id, user_id);
    }

    @Validator()
    public async getAllTokenAdmins() {
      await this.Ctx.Auth.checkAuthorization("ADMIN.getAllAdmins", "TOKEN");
      return await this.Ctx.Admin.getAllAdmins();
    }

    /**
     * This method can be invoked only when connected to remote OBP CS/EE network.
     */
    @Validator()
    public async getAllTokens() {
      await this.Ctx.Auth.checkAuthorization("TOKEN.getAllTokens", "TOKEN");
      return await this.Ctx.Token.getAllTokens();
    }

    /**
     * Function getTokenObject returns an Object of a Class which extends Token<any> Class.
     * User need to explicitly typecast it to desired Class to access Token properties.
     * @param {string} token_id Token Id of the Token
     * @returns Promise of <T extends Token<any>>
     */
    public async getTokenObject<T extends OchainModel<any>>(token_id: string): Promise<T> {
      if (!token_id) {
        throw Error("TokenID cannot be null/empty.");
      }
      const token = await this.Ctx.Token.get(token_id);
      if (token.token_name && token.assetType && token.assetType === "otoken") {
        let token_asset;
        switch (token.token_name) {
          case 'projecttoken':
              token_asset = new ProjectToken(token, false, true);
              return token_asset;
          default:
              throw new Error(`No token exists with ID [${token_id}]`);
        }
      } else {
        throw new Error(`No token exists with ID [${token_id}]`);
      }
    }

    @Validator(yup.string())
    public async getTokenDecimals(token_id: string) {
      const token_asset = await this.getTokenObject(token_id);
      await this.Ctx.Auth.checkAuthorization("TOKEN.getDecimals", "TOKEN");
      return {
        msg: `Token Id: ${token_id} has ${this.Ctx.Token.getDecimals(token_asset)} decimal places.`,
      };
    }

    @Validator(yup.string())
    public async getTokenById(token_id: string) {
      await this.Ctx.Auth.checkAuthorization("TOKEN.get", "TOKEN");
      const token = await this.getTokenObject(token_id);
      return token;
    }

    @Validator(yup.string())
    public async getTokenHistory(tokenId: string) {
      await this.Ctx.Auth.checkAuthorization("TOKEN.getTokenHistory", "TOKEN");
      return await this.Ctx.Token.history(tokenId);
    }

    /**
     * This method can be invoked only when connected to remote OBP CS/EE network.
     */
    @Validator(yup.string())
    public async getTokensByName(token_name: string) {
      await this.Ctx.Auth.checkAuthorization("TOKEN.getTokensByName", "TOKEN");
      return await this.Ctx.Token.getTokensByName(token_name);
    }
    //-----------------------------------------------------------------------------
    //Account Setup
    //-----------------------------------------------------------------------------

    @Validator(yup.string(), yup.string(), yup.string())
    public async createAccount(org_id: string, user_id: string) {
      await this.Ctx.Auth.checkAuthorization("ACCOUNT.createAccount", "TOKEN");
      return await this.Ctx.Account.createAccount(org_id, user_id, "fungible");
    }

    @Validator(yup.string(), yup.string(), yup.string())
    private async initAccount(org_id: string, user_id: string, token_id: string, token_name: string) {
      await this.Ctx.Auth.checkAuthorization("ACCOUNT.createAccount", "TOKEN");
      return await this.Ctx.Account.initializeFgAccount(org_id, user_id, token_id, token_name, 0);
    }


    @Validator(yup.string(), yup.string(), yup.string())
    public async initializeAccount(org_id: string, user_id: string, token_id: string) {
      await this.Ctx.Auth.checkAuthorization("ACCOUNT.createAccount", "TOKEN");
      const tokenAsset = await this.getTokenById(token_id);
      return await this.Ctx.Account.initializeFgAccount(org_id, user_id, token_id, tokenAsset["token_name"], 0);
    }

    @Validator(yup.string(), yup.string())
    public async associateTokenToAccount(account_id: string, token_id: string) {
      await this.Ctx.Auth.checkAuthorization("ACCOUNT.associateToken", "TOKEN");
      return await this.Ctx.Account.associateToken(account_id, token_id);
    }


    @Validator(yup.string(), yup.string(), yup.string())
    public async associateTokenToUser(org_id: string, user_id: string, token_id:string){
      await this.Ctx.Auth.checkAuthorization("ACCOUNT.getAccountsByUser", "TOKEN", org_id, user_id);
      const accounts =  await this.Ctx.Account.getAccountsByUser(org_id, user_id);
      var account_id = "";
      accounts.forEach( (element) => {
        if(element["token_id"] == ""){
          account_id = element["account_id"]
        }
      });
      return await this.Ctx.Account.associateToken(account_id, token_id);
    }


    /**
     * This method can be invoked only when connected to remote OBP CS/EE network.
     */
    @Validator()
    public async getAllAccounts() {
      await this.Ctx.Auth.checkAuthorization("ACCOUNT.getAllAccounts", "TOKEN");
      return await this.Ctx.Account.getAllAccounts();
    }

    /**
     * This method can be invoked only when connected to remote OBP CS/EE network.
     */
    @Validator(yup.string())
    public async getAllAccountsByToken(token_id: string) {
      await this.Ctx.Auth.checkAuthorization("ACCOUNT.getAllAccounts", "TOKEN");
      return await this.Ctx.Account.getAllAccountsByToken(token_id);
    }

    /**
     * This method can be invoked only when connected to remote OBP CS/EE network.
     */
    @Validator(yup.string(), yup.string())
    public async getAccountsByUser(org_id: string, user_id: string) {
      await this.Ctx.Auth.checkAuthorization("ACCOUNT.getAccountsByUser", "TOKEN", org_id, user_id);
      return await this.Ctx.Account.getAccountsByUser(org_id, user_id);
    }

    @Validator(yup.string())
    public async getUserByAccountId(account_id: string) {
      return await this.Ctx.Account.getUserByAccountId(account_id);
    }

    @Validator(yup.string(), yup.string(), yup.string())
    public async getAccount(token_id: string, org_id: string, user_id: string) {
      const account_id = await this.Ctx.Account.generateAccountId(token_id, org_id, user_id);
      await this.Ctx.Auth.checkAuthorization("ACCOUNT.getAccount", "TOKEN", account_id);
      return await this.Ctx.Account.getAccount(account_id);
    }

    @Validator(yup.string(), yup.string(), yup.string())
    public async getAccountHistory(token_id: string, org_id: string, user_id: string) {
      const account_id = await this.Ctx.Account.generateAccountId(token_id, org_id, user_id);
      await this.Ctx.Auth.checkAuthorization("ACCOUNT.history", "TOKEN", account_id);
      return await this.Ctx.Account.history(account_id);
    }

    @Validator(yup.string(), yup.string(), yup.string())
    public async getAccountTransactionHistory(token_id: string, org_id: string, user_id: string) {
      const account_id = await this.Ctx.Account.generateAccountId(token_id, org_id, user_id);
      await this.Ctx.Auth.checkAuthorization("ACCOUNT.getAccountTransactionHistory", "TOKEN", account_id);
      return await this.Ctx.Account.getAccountTransactionHistory(account_id, org_id, user_id.toLowerCase());
    }

  @Validator(yup.string(), yup.string(), yup.string(), yup.object().nullable())
    public async getAccountTransactionHistoryWithFilters(token_id: string, org_id: string, user_id: string, filters?: Filters) {
      const account_id = await this.Ctx.Account.generateAccountId(token_id, org_id, user_id);
      await this.Ctx.Auth.checkAuthorization("ACCOUNT.getAccountTransactionHistoryWithFilters", "TOKEN", account_id);
      return await this.Ctx.Account.getAccountTransactionHistoryWithFilters(account_id, org_id, user_id.toLowerCase(), filters);
    }

    @Validator(yup.string())
    public async getSubTransactionsById(transaction_id: string) {
      await this.Ctx.Auth.checkAuthorization("ACCOUNT.getSubTransactionsById", "TOKEN", transaction_id);
      return await this.Ctx.Account.getSubTransactionsById(transaction_id);
    }

    @Validator(yup.string(), yup.object().nullable())
    public async getSubTransactionsByIdWithFilters(transaction_id: string, filters?: SubTransactionFilters) {
      await this.Ctx.Auth.checkAuthorization("ACCOUNT.getSubTransactionsByIdWithFilters", "TOKEN", transaction_id);
      return await this.Ctx.Account.getSubTransactionsByIdWithFilters(transaction_id, filters);
    }

    @Validator(yup.string(), yup.string(), yup.string())
    public async getAccountBalance(token_id: string, org_id: string, user_id: string) {
      const account_id = await this.Ctx.Account.generateAccountId(token_id, org_id, user_id);
      await this.Ctx.Auth.checkAuthorization("ACCOUNT.getAccountBalance", "TOKEN", account_id);
      return await this.Ctx.Account.getAccountBalance(account_id);
    }

    @Validator(yup.date())
    public async deleteHistoricalTransactions(time_to_expiration: Date) {
      await this.Ctx.Auth.checkAuthorization("TRANSACTION.deleteTransactions", "TOKEN");
      return await this.Ctx.Transaction.deleteTransactions(time_to_expiration);
    }

    @Validator(yup.string())
    public async getTransactionById(transaction_id: string) {
      return await this.Ctx.Transaction.getTransactionById(transaction_id);
    }

    @Validator(yup.string(), yup.string(), yup.string())
    public async getAccountStatus(token_id: string, org_id: string, user_id: string) {
      const account_id = await this.Ctx.Account.generateAccountId(token_id, org_id, user_id);
      await this.Ctx.Auth.checkAuthorization("ACCOUNT_STATUS.get", "TOKEN", account_id);
      try {
        return await this.Ctx.AccountStatus.getAccountStatus(account_id);
      } catch (err) {
        return await this.Ctx.AccountStatus.saveAccountStatus(account_id, AccountStatus.ACTIVE);
      }
    }

    @Validator(yup.string(), yup.string(), yup.string())
    public async getAccountStatusHistory(token_id: string, org_id: string, user_id: string) {
      const account_id = await this.Ctx.Account.generateAccountId(token_id, org_id, user_id);
      await this.Ctx.Auth.checkAuthorization("ACCOUNT_STATUS.history", "TOKEN", account_id);
      const status_id = await this.Ctx.AccountStatus.generateAccountStatusId(account_id);
      return await this.Ctx.AccountStatus.history(status_id);
    }

    @Validator(yup.string(), yup.string(), yup.string())
    public async activateAccount(token_id: string, org_id: string, user_id: string) {
      await this.Ctx.Auth.checkAuthorization("ACCOUNT_STATUS.activateAccount", "TOKEN");
      const account_id = await this.Ctx.Account.generateAccountId(token_id, org_id, user_id);
      return await this.Ctx.Account.activateAccount(account_id);
    }

    @Validator(yup.string(), yup.string(), yup.string())
    public async suspendAccount(token_id: string, org_id: string, user_id: string) {
      await this.Ctx.Auth.checkAuthorization("ACCOUNT_STATUS.suspendAccount", "TOKEN");
      const account_id = await this.Ctx.Account.generateAccountId(token_id, org_id, user_id);
      return await this.Ctx.Account.suspendAccount(account_id);
    }

    @Validator(yup.string(), yup.string(), yup.string())
    public async deleteAccount(token_id: string, org_id: string, user_id: string) {
      await this.Ctx.Auth.checkAuthorization("ACCOUNT_STATUS.deleteAccount", "TOKEN");
      const account_id = await this.Ctx.Account.generateAccountId(token_id, org_id, user_id);
      return await this.Ctx.Account.deleteAccount(account_id);
    }


    //-----------------------------------------------------------------------------
    //Mintable Behavior
    //-----------------------------------------------------------------------------

    @Validator(yup.string(),  yup.number().positive())
    public async issueTokens(token_id: string, quantity?: number) {
      const token_asset = await this.getTokenObject(token_id);
      const account_id = await this.Ctx.Account.generateAccountId(token_id, token_asset["org_id_project_wallet"], token_asset["user_id_project_wallet"]);
      if(token_asset["token_category"] == "QUOTA"){
        return await this.Ctx.Token.mint(token_asset["token_amount"], token_asset, account_id);
      }else{
        return await this.Ctx.Token.mint(quantity, token_asset, account_id);
      }
    }

    @Validator(yup.string())
    public async getTotalMintedTokens(token_id: string) {
      const token_asset = await this.getTokenObject(token_id);
      await this.Ctx.Auth.checkAuthorization("TOKEN.getTotalMintedTokens", "TOKEN");
      const totalMintedTokens = await this.Ctx.Token.getTotalMintedTokens(token_asset);
      return {
        msg: `Total minted token for Token Id: ${token_id} is ${totalMintedTokens} tokens.`,
        quantity: totalMintedTokens,
      };
    }

    @Validator(yup.string())
    public async getNetTokens(token_id: string) {
      const token_asset = await this.getTokenObject(token_id);
      await this.Ctx.Auth.checkAuthorization("TOKEN.getNetTokens", "TOKEN");
      const netTokens = await this.Ctx.Token.getNetTokens(token_asset);
      return {
        msg: `Net supply of token for Token Id: ${token_id} is ${netTokens} tokens.`,
        quantity: netTokens,
      };
    }

    //-----------------------------------------------------------------------------
    //Transferable Behavior
    //-----------------------------------------------------------------------------

    @Validator(yup.array().of(yup.object()))
    public async multipleAtomicTransfers(atomic_transactions: singleTransaction[]){
      const accounts = {}
      const res = []
      for(const s in atomic_transactions){

        const t = atomic_transactions[s]

        const token_id = t["token_id"];


        const from_user_id = t["from_user_id"]
        const from_org_id = t["from_org_id"]

        const to_user_id = t["to_user_id"]
        const to_org_id = t["to_org_id"]

        const token_asset = await this.getTokenById(t["token_id"]);


        let fromAccount;

        try{
          fromAccount =  await this.getAccount(token_id, from_org_id, from_user_id);
        }catch(e){
          fromAccount = await this.Ctx.Account.initializeFgAccount(from_org_id,  from_user_id, token_id, token_asset["token_name"], 0)
        }

        if(!(fromAccount["account_id"] in accounts)){
          accounts[fromAccount["account_id"]] = fromAccount
        }
        t["from_account_id"] = fromAccount["account_id"]

        let toAccount;
        try{
          toAccount =  await this.getAccount(token_id, to_org_id, to_user_id);
        }catch(e){
          toAccount = await this.Ctx.Account.initializeFgAccount(to_org_id,  to_user_id, token_id, token_asset["token_name"], 0)
      
        }  
        if(!(toAccount["account_id"] in accounts)){
          accounts[toAccount["account_id"]] = toAccount
        }

        t["to_account_id"] = toAccount["account_id"]
      }


      for(const s in atomic_transactions){

        const t = atomic_transactions[s]

        const token_asset = await this.getTokenById(t["token_id"]);

        const from_account_id = t["from_account_id"]
        const to_account_id = t["to_account_id"]

        const res_t = await this.Ctx.Token.createSingleTransaction(accounts[from_account_id], accounts[to_account_id], t["quantity"], token_asset, +s);
        res.push(res_t)

        accounts[from_account_id]["balance"] -= t["quantity"];
        accounts[to_account_id]["balance"] += t["quantity"];
        
      }

      for(const a in accounts){
        const acc = accounts[a]
         try{
          await this.getAccount(acc["token_id"], acc["org_id"], acc["user_id"]);
          await this.Ctx.Account.update(acc);
         }catch(e){
          await this.Ctx.Account.initializeFgAccount(acc["org_id"], acc["user_id"], acc["token_id"], acc["token_name"], acc["balance"])
         }
         
      }

      return {"success": true, "transactions": res};
    }


    
    @Validator(yup.string(), yup.string(), yup.string(), yup.string(), yup.string(), yup.number())
    public async transferTokens(token_id: string, from_org_id: string, from_user_id: string, to_org_id: string, to_user_id: string, quantity: number){
      
      const tokenAsset = await this.getTokenById(token_id);
      //check sender balance
      try{
        const accountBalance = await this.getAccountBalance(token_id, from_org_id, from_user_id);
        if(+accountBalance["user_balance"] < quantity){
          throw Error();
        }
      }catch(e){
        throw Error("Sender account has no sufficient balance to transfers");
      }

      const fromAccount = await this.getAccount(token_id, from_org_id, from_user_id);
      //check if the receiver user exists
      let toAccount;
      try{
        toAccount = await this.getAccount(token_id, to_org_id, to_user_id);
        return await this.Ctx.Token.transfer(fromAccount["account_id"], toAccount["account_id"], quantity, tokenAsset);
      }catch(e){
        toAccount = await this.Ctx.Account.initializeFgAccount(to_org_id, to_user_id, token_id, tokenAsset["token_name"], quantity);
        return await this.Ctx.Token.singleTrasnferFrom(fromAccount['account_id'], toAccount, quantity, tokenAsset);

      }
    }


    @Validator(yup.string(),  yup.string(), yup.string(), yup.number())
    public async transferTokensFromProjectWallet(token_id: string, to_org_id: string, to_user_id: string, quantity: number){
    
      
      const tokenAsset = await this.getTokenById(token_id);
      const from_org_id = tokenAsset["org_id_project_wallet"]
      const from_user_id = tokenAsset["user_id_project_wallet"]
      //check sender balance
      try{
        const accountBalance = await this.getAccountBalance(token_id, from_org_id, from_user_id);
        if(+accountBalance["user_balance"] < quantity){
          throw Error();
        }
      }catch(e){
        throw Error("Sender account has no sufficient balance to transfers");
      }

      const fromAccount = await this.getAccount(token_id, from_org_id, from_user_id);
      //check if the receiver user exists
      let toAccount;
      try{
        toAccount = await this.getAccount(token_id, to_org_id, to_user_id);
        return await this.Ctx.Token.transfer(fromAccount["account_id"], toAccount["account_id"], quantity, tokenAsset);
      }catch(e){
        toAccount = await this.Ctx.Account.initializeFgAccount(to_org_id, to_user_id, token_id, tokenAsset["token_name"], quantity);
        return await this.Ctx.Token.singleTrasnferFrom(fromAccount['account_id'], toAccount, quantity, tokenAsset);

      }
    }

    @Validator(yup.string(),  yup.string(), yup.string(), yup.number())
    public async transferTokensFromBonusWallet(token_id: string, to_org_id: string, to_user_id: string, quantity: number){
      
      const tokenAsset = await this.getTokenById(token_id);
      const from_org_id = tokenAsset["org_id_bonus_wallet"]
      const from_user_id = tokenAsset["user_id_bonus_wallet"]
      //check sender balance
      try{
        const accountBalance = await this.getAccountBalance(token_id, from_org_id, from_user_id);
        if(+accountBalance["user_balance"] < quantity){
          throw Error();
        }
      }catch(e){
        throw Error("Sender account has no sufficient balance to transfers");
      }

      const fromAccount = await this.getAccount(token_id, from_org_id, from_user_id);
      //check if the receiver user exists
      let toAccount;
      try{
        toAccount = await this.getAccount(token_id, to_org_id, to_user_id);
        return await this.Ctx.Token.transfer(fromAccount["account_id"], toAccount["account_id"], quantity, tokenAsset);
      }catch(e){
        toAccount = await this.Ctx.Account.initializeFgAccount(to_org_id, to_user_id, token_id, tokenAsset["token_name"], quantity);
        return await this.Ctx.Token.singleTrasnferFrom(fromAccount['account_id'], toAccount, quantity, tokenAsset);

      }
    }


    @Validator(yup.string(), yup.number(), yup.array())
    public async distributeBonus(token_id: string,  quantity: number, transaction: any){
  
      for(const t in transaction){
        const to_org_id = t["to_org_id"];
        const to_user_id = t["to_user_id"];
        const amount = +t["amount"];

        await this.transferTokensFromBonusWallet(token_id, to_org_id, to_user_id, amount);
      }

      return {"success": true, "msg": `Succesfully distributed ${quantity} tokens`}


    }


    /*
    @Validator(yup.string(), yup.string(), yup.string(), yup.string(), yup.string(), yup.number().positive())
    public async transferTokens(token_id: string, from_org_id: string, from_user_id: string, to_org_id: string, to_user_id: string, quantity: number) {
      const token_asset = await this.getTokenObject(token_id);
      const from_account_id = await this.Ctx.Account.generateAccountId(token_id, from_org_id, from_user_id);

      const to_account_id = await this.Ctx.Account.generateAccountId(token_id, to_org_id, to_user_id);
      return await this.Ctx.Token.transfer(from_account_id, to_account_id, quantity, token_asset);
    }
    */

    /*
    @Validator(yup.string(), yup.string(), yup.string(), yup.number().positive())
    public async transferTokensFromProjectWallet(token_id: string, to_org_id: string, to_user_id: string, quantity: number) {
      const token_asset = await this.getTokenObject(token_id);
      const from_account_id = await this.Ctx.Account.generateAccountId(token_id, token_asset["org_id_project_wallet"], token_asset["user_id_project_wallet"]);

      const to_account_id = await this.Ctx.Account.generateAccountId(token_id, to_org_id, to_user_id);
      return await this.Ctx.Token.transfer(from_account_id, to_account_id, quantity, token_asset);
    }*/

    /*
    @Validator(yup.string(), yup.string(), yup.string(), yup.number().positive())
    public async transferTokensFromBonusWallet(token_id: string, to_org_id: string, to_user_id: string, quantity: number) {
      const token_asset = await this.getTokenObject(token_id);
      const from_account_id = await this.Ctx.Account.generateAccountId(token_id, token_asset["org_id_bonus_wallet"], token_asset["user_id_bonus_wallet"]);

      const to_account_id = await this.Ctx.Account.generateAccountId(token_id, to_org_id, to_user_id);
      return await this.Ctx.Token.transfer(from_account_id, to_account_id, quantity, token_asset);
    }*/

    @Validator(yup.string(), yup.array().of(yup.object()))
    public async bulkTransferTokens(token_id: string, flow: object[]) {
      const token_asset = await this.getTokenObject(token_id);
      return await this.Ctx.Token.bulkTransfer(flow, token_asset);
    }

      
    //-----------------------------------------------------------------------------
    //Token Conversion
    //-----------------------------------------------------------------------------

    @Validator(yup.string(), yup.string())
    public async initializeExchangePoolUser(org_id: string, user_id: string) {
      await this.Ctx.Auth.checkAuthorization("TOKEN_CONVERSION.initializeExchangePoolUser", "TOKEN");
      return await this.Ctx.TokenConvertor.initializeExchangePoolUser(org_id, user_id);
    }

    @Validator(yup.array().of(yup.string()))
    public async createExchangePoolAccounts(token_ids: string[]) {
      await this.Ctx.Auth.checkAuthorization("TOKEN_CONVERSION.initializeExchangePoolUser", "TOKEN");
      return await this.Ctx.TokenConvertor.createExchangePoolAccounts(token_ids);
    }

    @Validator(yup.string(), yup.string())
    public async getConversionRate(from_token_id: string, to_token_id: string) {
      await this.Ctx.Auth.checkAuthorization("TOKEN_CONVERSION.getConversionRate", "TOKEN");
      const conversion_rate_id = await this.Ctx.TokenConversionRate.getConversionRateId(from_token_id, to_token_id);
      return await this.Ctx.TokenConversionRate.get(conversion_rate_id);
    }

    @Validator(yup.string(), yup.string(), yup.number())
    public async addConversionRate(from_token_id: string, to_token_id: string, token_conversion_rate: number) {
      await this.Ctx.Auth.checkAuthorization("TOKEN_CONVERSION.addConversionRate", "TOKEN");
      return await this.Ctx.TokenConvertor.addConversionToken(from_token_id, to_token_id, token_conversion_rate);
    }

    @Validator(yup.string(), yup.string(), yup.number())
    public async updateConversionRate(from_token_id: string, to_token_id: string, token_conversion_rate: number) {
      await this.Ctx.Auth.checkAuthorization("TOKEN_CONVERSION.updateConversionRate", "TOKEN");
      return await this.Ctx.TokenConvertor.updateTokenConversionRate(from_token_id, to_token_id, token_conversion_rate);
    }

    @Validator(yup.string(), yup.number(), yup.number())
    public async mintWithFundingExchangePool(token_id: string, token_quantity: number, percentage_token_to_exchange_pool: number) {
      return await this.Ctx.TokenConvertor.mintWithFundingExchangePool(token_id, token_quantity, percentage_token_to_exchange_pool);
    }

    @Validator(yup.string(), yup.string(), yup.string(), yup.string(), yup.number())
    public async tokenConversion(
      from_token_id: string,
      to_token_id: string,
      to_org_id: string,
      to_user_id: string,
      token_quantity: number
    ) {
      await this.Ctx.Auth.checkAuthorization("TOKEN_CONVERSION.tokenConversion", "TOKEN");
      return await this.Ctx.TokenConvertor.tokenConversion(from_token_id, to_token_id, to_org_id, to_user_id, token_quantity);
    }
      
    @Validator(yup.string(), yup.string(), yup.string())
    public async getConversionHistory(token_id: string, org_id: string, user_id: string) {
      const account_id = await this.Ctx.Account.generateAccountId(token_id, org_id, user_id);
      await this.Ctx.Auth.checkAuthorization("ACCOUNT.getConversionHistory", "TOKEN", account_id);
      return await this.Ctx.Account.getTokenConversionHistory(account_id, org_id, user_id);
    }

    @Validator(yup.string(), yup.string())
    public async getConversionRateHistory(from_token_id: string, to_token_id: string) {
      const conversion_rate_id = await this.Ctx.TokenConversionRate.getConversionRateId(from_token_id, to_token_id);
      await this.Ctx.Auth.checkAuthorization("TOKEN_CONVERSION.getConversionRateHistory", "TOKEN");
      return await this.Ctx.TokenConversionRate.history(conversion_rate_id);
    }

    @Validator()
    public async getExchangePoolUser() {
      await this.Ctx.Auth.checkAuthorization("TOKEN_CONVERSION.getExchangePoolUser", "TOKEN");
      return await this.Ctx.TokenConvertor.getExchangePoolUser();
    }

    
    
    //-----------------------------------------------------------------------------
      
    /**
     *
     * BDB sql rich queries can be executed in OBP CS/EE.
     * This method can be invoked only when connected to remote OBP CS/EE network.
     *
     */
    @Validator(yup.string())
    public async executeQuery(query: string) {
      const result = await this.query(query);
      return result;
    }
  }

