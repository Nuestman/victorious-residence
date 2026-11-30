import type { AppSettings } from "@/lib/settings";

export type MomoProvider = {
  id: "MOMO_MTN" | "MOMO_TELECEL";
  name: string;
  number: string;
  ussd: string;
};

/** Merchant numbers come from settings; the network USSD menus are fixed. */
export function momoProviders(
  settings: Pick<AppSettings, "momoMtnNumber" | "momoTelecelNumber">,
): MomoProvider[] {
  return [
    {
      id: "MOMO_MTN",
      name: "MTN MoMo",
      number: settings.momoMtnNumber,
      ussd: "*170#",
    },
    {
      id: "MOMO_TELECEL",
      name: "Telecel Cash",
      number: settings.momoTelecelNumber,
      ussd: "*110#",
    },
  ];
}

export const PAYMENT_METHODS = [
  "BANK_TRANSFER",
  "MOMO_MTN",
  "MOMO_TELECEL",
  "CARD",
] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

/** Methods residents can submit today (card waits for in-app payments). */
export const OFF_SYSTEM_PAYMENT_METHODS: readonly PaymentMethod[] = [
  "BANK_TRANSFER",
  "MOMO_MTN",
  "MOMO_TELECEL",
];

export function isPaymentMethod(value: unknown): value is PaymentMethod {
  return (
    typeof value === "string" &&
    (PAYMENT_METHODS as readonly string[]).includes(value)
  );
}

export function paymentMethodLabel(method: PaymentMethod): string {
  switch (method) {
    case "BANK_TRANSFER":
      return "Bank transfer";
    case "MOMO_MTN":
      return "MTN MoMo";
    case "MOMO_TELECEL":
      return "Telecel Cash";
    case "CARD":
      return "Debit or credit card";
    default: {
      const _exhaustive: never = method;
      return _exhaustive;
    }
  }
}

/** `#` must be percent-encoded or the dialer drops everything after it. */
export function ussdHref(code: string): string {
  return `tel:${code.replace(/#/g, "%23")}`;
}
