/**
 *
 * Copyright (c) 2022, Oracle and/or its affiliates. All rights reserved.
 *
 */
import ChaincodeSDK from './lib/chaincode';

import { Etixpay_v2Controller } from './src/controller/etixpay_v2.controller';


ChaincodeSDK({
    chainCodeName: 'etixpay_v2',
    chainCode: Etixpay_v2Controller,
});
