import { Currencies } from 'src/shared/database/peatio_production/entities/Currencies';

export class Withdraw {
  trackingId: number;
  uid: string;
  memberId: number;
  currency: Currencies;
  amount: number;
  otp: string;
  beneficiaryId: string;

  constructor(
    trackingId: number,
    uid: string,
    memberId: number,
    currency: Currencies,
    amount: number,
    otp: string,
    beneficiaryId: string
  ) {
    this.trackingId = trackingId;
    this.uid = uid;
    this.memberId = memberId;
    this.currency = currency;
    this.amount = amount;
    this.otp = otp;
    this.beneficiaryId = beneficiaryId;
  }
}

export interface WalletWithdrawCCY {
  uid: string;
  fee: string;
  amount: string;
  currency: string;
  otp: string;
  beneficiary_id: string;
}

export interface WithdrawTrackingData {
  status: 'success' | 'error' | 'skipped' | 'info';
  message: string;
}

export const WithdrawTrackingStep = {
  withdrawLimit: {
    key: 'withdrawLimit',
    value: 'withdraw_limit',
  },
  transfer: {
    key: 'transfer',
    value: 'transfer',
  },
  ethfee: {
    key: 'ethfee',
    value: 'ethfee',
  },
  peatioWithdraw: {
    key: 'peatioWithdraw',
    value: 'peatio_withdraw',
  },
  otherError: {
    key: 'otherError',
    value: 'other_error',
  },
};

export interface IChildCurrency {
  id: string;
  parent_id: string;
  name: string;
  price: string;
  blockchain_key: string;
  blockchain_name: string;
  type: string;
  deposit_enabled: boolean;
  withdrawal_enabled: boolean;
  deposit_fee: string;
  min_deposit_amount: string;
  withdraw_fee: string;
  min_withdraw_amount: string;
  withdraw_limit_24h: string;
  withdraw_limit_72h: string;
  precision: number;
  position: number;
  icon_url: string;
  visible: boolean;
}
