import { IChildCurrency } from 'src/modules/withdraw/models/withdraw.model';
import { Currencies } from '../database/peatio_production/entities/Currencies';
import { toNumber } from 'lodash';

export const mapCurrency = (
  childCurrencyObj: Currencies,
  blockchainName: string
): IChildCurrency => {
  return {
    id: childCurrencyObj.id,
    parent_id: childCurrencyObj.parentId,
    blockchain_key: childCurrencyObj.blockchainKey,
    blockchain_name: blockchainName,
    deposit_enabled: childCurrencyObj.depositEnabled ? true : false,
    withdrawal_enabled: childCurrencyObj.withdrawalEnabled ? true : false,
    type: childCurrencyObj.type,
    price: toNumber(childCurrencyObj.price).toPrecision(
      childCurrencyObj.precision
    ),
    min_deposit_amount: toNumber(childCurrencyObj.minDepositAmount).toPrecision(
      childCurrencyObj.precision
    ),
    min_withdraw_amount: toNumber(
      childCurrencyObj.minWithdrawAmount
    ).toPrecision(childCurrencyObj.precision),
    deposit_fee: toNumber(childCurrencyObj.depositFee).toPrecision(
      childCurrencyObj.precision
    ),
    withdraw_fee: toNumber(childCurrencyObj.withdrawFee).toPrecision(
      childCurrencyObj.precision
    ),
    name: childCurrencyObj.name,
    withdraw_limit_24h: toNumber(
      childCurrencyObj.withdrawLimit_24h
    ).toPrecision(childCurrencyObj.precision),
    withdraw_limit_72h: toNumber(
      childCurrencyObj.withdrawLimit_72h
    ).toPrecision(childCurrencyObj.precision),
    position: childCurrencyObj.position,
    precision: childCurrencyObj.precision,
    icon_url: childCurrencyObj.iconUrl,
    visible: childCurrencyObj.visible ? true : false,
  };
};
