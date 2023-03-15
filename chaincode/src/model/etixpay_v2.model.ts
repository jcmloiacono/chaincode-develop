/**
 *
 * Copyright (c) 2022, Oracle and/or its affiliates. All rights reserved.
 *
 */

import * as yup from "yup";
import { Id, Mandatory, Validate, Default, Embedded, Derived, ReadOnly } from "../../lib/decorators";
import { OchainModel } from "../../lib/ochain-model";
import { STRATEGY } from "../../lib/utils";
import { EmbeddedModel } from "../../lib/ochain-embedded-model";

@Id("token_id")
export class ProjectToken extends OchainModel<ProjectToken> {
  public readonly assetType = "otoken";

  @Mandatory()
  @Validate(
    yup
      .string()
      .required()
      .matches(/^[A-Za-z0-9][A-Za-z0-9_-]*$/)
      .max(16)
  )
  public token_id: string;

  @ReadOnly("projecttoken")
  public token_name: string;

  @Validate(yup.string().trim().max(256))
  public token_desc: string;

  @ReadOnly("ttf+")
  public token_standard: string;

  @ReadOnly("fungible")
  public token_type: string;

  @ReadOnly("fractional")
  public token_unit: string;

  @ReadOnly(["divisible","mintable","transferable"])
  public behaviors: string[];


  @ReadOnly({ max_mint_quantity: 0 })
  public mintable: object;

  @ReadOnly({ decimal: 8 }) 
  public divisible: object;

  @Validate(yup.string())
  public token_category: string;
  
  @Validate(yup.string())
  public initial_token: string;
  
  @Validate(yup.string())
  public currency: string;
  
  @Validate(yup.number())
  public token_value: number;
  
  @Validate(yup.number())
  public token_amount: number;
  
  @Validate(yup.boolean())
  public guarantee: boolean;
  
  @Validate(yup.number())
  public revenue_sharing: number;
  
  @Validate(yup.date())
  public ito_start: Date;
  
  @Validate(yup.date())
  public ito_end: Date;
  
  @Validate(yup.boolean())
  public sharing_rules: boolean;
  
  @Validate(yup.boolean())
  public referred: boolean;
  
  @Validate(yup.boolean())
  public refund_fund: boolean;
  
  @Validate(yup.date())
  public sending_date: Date;
  
  @Validate(yup.date())
  public refunding_date: Date;
  
  @Validate(yup.string())
  public org_id_project_wallet: string;
  
  @Validate(yup.string())
  public user_id_project_wallet: string;
  
  @Validate(yup.string())
  public org_id_bonus_wallet: string;
  
  @Validate(yup.string())
  public user_id_bonus_wallet: string;
  
}





export class singleTransaction{
  public token_id: string;
  public from_org_id: string;
  public from_user_id: string;
  public to_org_id: string;
  public to_user_id: string;
  public quantity: number;
}