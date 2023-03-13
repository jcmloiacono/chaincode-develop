"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const chaincode_1 = require("./lib/chaincode");
const etixpay_v2_controller_1 = require("./src/controller/etixpay_v2.controller");
(0, chaincode_1.default)({
    chainCodeName: 'etixpay_v2',
    chainCode: etixpay_v2_controller_1.Etixpay_v2Controller,
});
//# sourceMappingURL=main.js.map