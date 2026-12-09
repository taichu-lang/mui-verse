export type CurrencyCode = "RUB" | "USD";
export type PaymentProviderType =
  "dukpay" | "airwallex" | "tinkoff" | "pricpay" | "yookassa";
export type PaymentMethodType =
  "card" | "yoomoney" | "sbp" | "sberpay" | "tpay";
export type PaymentStatus = "pending" | "success" | "failed";

export const CurrencySymbols: Record<CurrencyCode, string> = {
  USD: "$",
  RUB: "₽",
};

export interface PaymentRequest {
  amount: number;
  currency: string;
  method: PaymentMethodType;
  provider: PaymentProviderType;
  order_id: string;
  return_url: string;
}

export type CheckoutType = "external" | "embedded";

export interface ExternalCheckout {
  checkout_url: string;
}

export interface EmbeddedCheckout {
  client_secret: string;
}

export interface PaymentResponse {
  payment_id: string;
  order_id: string;
  type: CheckoutType;
  external?: ExternalCheckout;
  embedded?: EmbeddedCheckout;
}
