# ETIXPAY



This doc resumes all the features implemented so far in the ETIXPAY chaincode.


# Assets

In the Chaincode there is a single asset described by several attributes, those attributes define also its behaviour.


Attributes:
- <span style="color:green">*token_category*</span> : string \
QUOTA or CREDIT, with QUOTA the first token creation will produce the maximum amount of token possible (token_amount)
- <span style="color:green">*token_name*</span> : string 
- <span style="color:green">*initial_token*</span> : string
- <span style="color:green">*currency*</span> : string
- <span style="color:green">*token_value*</span> : number
- <span style="color:green">*guarantee*</span> : boolean
- <span style="color:green">*revenue_sharing*</span> : number
- <span style="color:green">*ito_start*</span> : date (YYYY-MM-DD)
- <span style="color:green">*ito_end*</span> : date (YYYY-MM-DD)
- <span style="color:green">*sharing_rules*</span> : boolean 
- <span style="color:green">*referred*</span> : boolean
- <span style="color:green">*refund_fund*</span> : boolean
- <span style="color:green">*sending_date*</span> : date (YYYY-MM-DD)
- <span style="color:green">*refunding_date*</span> : date (YYYY-MM-DD)
- <span style="color:green">*org_id_project_wallet*</span> : string
- <span style="color:green">*user_id_project_wallet*</span> : string\
Information about the project wallet, i.e. the one in which the token are initially minted and where they return in case of some user exit
- <span style="color:green">*org_id_bonus_wallet*</span> : string
- <span style="color:green">*user_id_bonus_wallet*</span> : string\
Information about the bonus wallet, i.e. the one used to share tix tokens as ownership bonus each month


# Rest API

The following APIs can be called given an authentication. In postman it's mandatory to use basic auth, providing email and password used for Oracle Blochain Platform registration.

We provide a REST api interface for control the lifecycle of tokens. All the following requests give back the same structure, more details about that are given both in case of success and error.


**Response structure**
```json
{
    "returnCode": "Success",
    "error": "",
    "result": {}
}
```

**Error structure**
```json
{
    "returnCode": "Failure",
    "error": "error message",
    "result": null
}
```

## Chaincode Initialization
It's necessary to initialize the code, providing a list of *org_id*, *user_id* pairs, which they identify the admins of this chaincode. 


**Endpoint**\
https://protocol73bc-2-ticketcoin-fra.blockchain.ocp.oraclecloud.com:7443/restproxy/api/v2/channels/default/transactions


**POST request body**

```json
{
    "chaincode": "tix",
    "args": [
        "init",
        "[{\"org_id\": \"org_id\", \"user_id\": \"user_id\"}]",
    ],
    "timeout": 18000,
    "sync": true,
    "isInit": true
}
```


## Token Creation
To create properly a new token, it's required to define all its attributes and to bind the bonus wallet and the project wallet to it. 


**Endpoint**\
https://protocol73bc-2-ticketcoin-fra.blockchain.ocp.oraclecloud.com:7443/restproxy/api/v2/channels/default/transactions


**POST request body**

```json
{
    "chaincode": "tix",
    "args": [
        "initializeEtixpayQuotaTokenToken",
        "{\"token_id\": \"token_id\", \"token_category\": \"CREDIT\", \"initial_token\": \"token_initial\",\"currency\": \"euro\",\"token_value\": 0.285,\"token_amount\": 581900000,\"guarantee\": true,\"revenue_sharing\": 8,\"ito_start\": \"2023-03-01\",\"ito_end\": \"2023-05-30\",\"sharing_rules\": true,\"referred\": false,\"refund_fund\": false,\"sending_date\": \"2023-03-00\",\"refunding_date\": \"2023-03-00\", \"org_id_project_wallet\": \"org_id_project\",  \"user_id_project_wallet\": \"user_id_project\", \"org_id_bonus_wallet\": \"org_id_bonus\", \"user_id_bonus_wallet\": \"user_id_bonus\"}"
    ],
    "timeout": 18000,
    "sync": true
}
```



## Token Emission
Token emission behaviour depends on the token category specified at initialization time. 
Indeed, if the token has "CREDIT" category, the mint will deposit in the projet wallet (identified by *org_id_project* and *user_id_project*) the amount of tokens specified in the chaincode invokation (parameter *quantity*) 
Otherwise, if the token has "QUOTA" category, the mint will deposit in the project wallet  the maximum amount of mintable token (i.e. *token_amount* property), and in this case the parameter *quantity* can be set at any value.

**Endpoint**\
https://protocol73bc-2-ticketcoin-fra.blockchain.ocp.oraclecloud.com:7443/restproxy/api/v2/channels/default/transactions


**POST request body**

```json
{
    "chaincode": "tix",
    "args": [
        "issueTokens",
        "token_id",
        "quantity"
    ],
    "timeout": 18000,
    "sync": true
}
```



## New User Creation

For new user creation, it's necessary to provide two informations: *org_id* and an *user_id*. The *org_id* can be used to distinguish categories of users, but if there is no such necessity, one can use a default value for this field (i.e. *0*).


**Endpoint**\
https://protocol73bc-2-ticketcoin-fra.blockchain.ocp.oraclecloud.com:7443/restproxy/api/v2/channels/default/transactions


**POST request body**

```json
{
    "chaincode": "tix",
    "args": [
        "createAccount",
        "org_id",
        "user_id"
    ],
    "timeout": 18000,
    "sync": true
}
```



## Token Transfer From Project Wallet
To transfer tokens from the project wallet to an user or to the bonus wallet, it's necessary to indicate the *token_id* of the interested token, the receiver references (*org_id* and *user_id*) and the *quantity* to transfer. \
If the project wallet doesn't have a sufficient amount of token to transfer an error will occur. \
It's required that receiver has an account associated with the token *token_id* (second call of the New User Creation procedure). 

**Endpoint**\
https://protocol73bc-2-ticketcoin-fra.blockchain.ocp.oraclecloud.com:7443/restproxy/api/v2/channels/default/transactions


**POST request body**

```json
{
    "chaincode": "tix",
    "args": [
        "transferTokensFromProjectWallet",
        "token_id",
        "to_org_id",
        "to_user_id",
        "quantity"
    ],
    "timeout": 18000,
    "sync": true
}
```


## Token Transfer From Bonus Wallet
This method is mainly used to implement the automatic bonus token distribution.
To transfer tokens from the bonus wallet to an user, it's necessary to indicate the *token_id* of the interested token, the receiver user references (*org_id* and *user_id*) and the *quantity* to transfer. 
If the bonus wallet doesn't have a sufficient amount of token to transfer an error will occur. 
It's required that receiver has an account associated with the token *token_id* (second call of the New User Creation procedure). 

**Endpoint**\
https://protocol73bc-2-ticketcoin-fra.blockchain.ocp.oraclecloud.com:7443/restproxy/api/v2/channels/default/transactions


**POST request body**

```json
{
    "chaincode": "tix",
    "args": [
        "transferTokensFromBonusWallet",
        "token_id",
        "to_org_id",
        "to_user_id",
        "quantity"
    ],
    "timeout": 18000,
    "sync": true
}
```


## Token Transfer 
To transfer tokens from a user to another, it's necessary to indicate the emitter user references (*org_id* and *user_id*), the receiver user references (*org_id* and *user_id*) and the *quantity* to transfer.\
 It's required that both the sender and the receiver have an account associated with the token *token_id*.\
  If the sender doesn't have a sufficient amount of token to transfer an error will occur. 

**Endpoint**\
https://protocol73bc-2-ticketcoin-fra.blockchain.ocp.oraclecloud.com:7443/restproxy/api/v2/channels/default/transactions


**POST request body**

```json
{
    "chaincode": "tix",
    "args": [
        "transferTokens",
        "token_id",
        "from_org_id",
        "from_user_id",
        "to_org_id",
        "to_user_id",
        "quantity"
    ],
    "timeout": 18000,
    "sync": true
}
```

## Multiple Atomic Transfers
To make different transfers in an atomic way, i.e. even if just one fails none of them is committed to the chain. 
It requires a list of transaction, each one in a form of a sextuple: ("from_org_id", "from_user_id", "to_org_id", "to_user_id", "token_id", quantity)
 
**Endpoint**\
https://protocol73bc-2-ticketcoin-fra.blockchain.ocp.oraclecloud.com:7443/restproxy/api/v2/channels/default/transactions

**POST request body**

```json
{
    "chaincode": "tix",
    "args": [
        "multipleAtomicTransfers",
        "[{\"token_id\":\"token_id_1\",\"from_org_id\":\"from_org_id_1\",\"from_user_id\":\"from_user_id_1\",\"to_org_id\":\"to_org_id_1\",\"to_user_id\":\"to_user_id_1\",\"quantity\": quantity_1}, {\"token_id\":\"token_id_2\",\"from_org_id\":\"from_org_id_2\", \"from_user_id\":\"from_user_id_2\",\"to_org_id\":\"to_org_id_2\",\"to_user_id\":\"to_user_id_2\",\"quantity\":quantity_2}]"
    ],
    "timeout": 18000,
    "sync": true
}


```



## Multiple Atomic Transfers
To make different transfers in an atomic way, i.e. even if just one fails none of them is committed to the chain. 
It requires a list of transaction, each one in a form of a sextuple: ("from_org_id", "from_user_id", "to_org_id", "to_user_id", "token_id", quantity)
 
**Endpoint**\
https://protocol73bc-2-ticketcoin-fra.blockchain.ocp.oraclecloud.com:7443/restproxy/api/v2/channels/default/transactions

**POST request body**

```json
{
    "chaincode": "tix",
    "args": [
        "multipleAtomicTransfers",
        "[{\"token_id\":\"token_id_1\",\"from_org_id\":\"from_org_id_1\",\"from_user_id\":\"from_user_id_1\",\"to_org_id\":\"to_org_id_1\",\"to_user_id\":\"to_user_id_1\",\"quantity\": quantity_1}, {\"token_id\":\"token_id_2\",\"from_org_id\":\"from_org_id_2\", \"from_user_id\":\"from_user_id_2\",\"to_org_id\":\"to_org_id_2\",\"to_user_id\":\"to_user_id_2\",\"quantity\":quantity_2}]"
    ],
    "timeout": 18000,
    "sync": true
}


```



## Retrieve Users by Token
To retrieve the list of users who have some amount of the specified token or have had it at a certain time and now have a balance equal to *0*.

**Endpoint**\
https://protocol73bc-2-ticketcoin-fra.blockchain.ocp.oraclecloud.com:7443/restproxy/api/v2/channels/default/chaincode-queries


**POST request body**

```json
{
    "chaincode": "tix",
    "args": [
        "getAllAccountsByToken",
        "token_id"
    ],
    "timeout": 18000,
    "sync": true
}
```



## Retrieve Specific Token User Balance
To retrieve the token balance of a specific user, it's necessary to provide the user references (*org_id* and *user_id*) and the *token_id*.

**Endpoint**\
https://protocol73bc-2-ticketcoin-fra.blockchain.ocp.oraclecloud.com:7443/restproxy/api/v2/channels/default/chaincode-queries


**POST request body**

```json
{
    "chaincode": "tix",
    "args": [
        "getAccountBalance",
        "token_id",
        "org_id",
        "user_id",
    ],
    "timeout": 18000,
    "sync": true
}
```



## Retrieve All Tokens User Balance
To retrieve the balance of all tokens of an user, it's necessary to provide the user references (*org_id* and *user_id*).

**Endpoint**\
https://protocol73bc-2-ticketcoin-fra.blockchain.ocp.oraclecloud.com:7443/restproxy/api/v2/channels/default/chaincode-queries


**POST request body**

```json
{
    "chaincode": "tix",
    "args": [
        "getAccountsByUser",
        "org_id",
        "user_id"
    ],
    "timeout": 18000,
    "sync": true
}
```


## Total Token supply
To get the total amount of *token_id* minted so far.


**Endpoint**\
https://protocol73bc-2-ticketcoin-fra.blockchain.ocp.oraclecloud.com:7443/restproxy/api/v2/channels/default/chaincode-queries


**POST request body**

```json
{
    "chaincode": "tix",
    "args": [
        "getNetTokens",
        "token_id"
    ],
    "timeout": 18000,
    "sync": true
}
```


## Token Properties
To get the properties of a specified *token_id*.


**Endpoint**\
https://protocol73bc-2-ticketcoin-fra.blockchain.ocp.oraclecloud.com:7443/restproxy/api/v2/channels/default/chaincode-queries


**POST request body**

```json
{
    "chaincode": "tix",
    "args": [
        "getTokenById",
        "token_id"
    ],
    "timeout": 18000,
    "sync": true
}
```