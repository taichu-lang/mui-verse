import { BankCardIcon } from "@mui-verse/payment/icons/BankCard";
import { ChevronRightIcon } from "@mui-verse/payment/icons/ChevronRight";
import { MasterCardIcon } from "@mui-verse/payment/icons/MasterCard";
import { SberPayIcon } from "@mui-verse/payment/icons/SberPay";
import { SbpIcon } from "@mui-verse/payment/icons/Sbp";
import { TPayIcon } from "@mui-verse/payment/icons/TPay";
import { VisaIcon } from "@mui-verse/payment/icons/Visa";
import { YoomoneyIcon } from "@mui-verse/payment/icons/Yoomoney";
import {
  CurrencyCode,
  PaymentMethodType,
  PaymentProviderType,
} from "@mui-verse/payment/types";
import { cn } from "@mui-verse/ui/utils/cn";
import { useTranslations } from "next-intl";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

type onSwitchFunc = (
  method: PaymentMethodType,
  provider: PaymentProviderType,
) => Promise<void>;

const methodIcons: Record<PaymentMethodType, React.ElementType> = {
  card: BankCardIcon,
  yoomoney: YoomoneyIcon,
  sberpay: SberPayIcon,
  tpay: TPayIcon,
  sbp: SbpIcon,
};

function getMethodIcon(
  method: PaymentMethodType,
  currency: CurrencyCode,
): React.ReactNode {
  if (currency === "USD") {
    return (
      <div className="flex items-center gap-1">
        <VisaIcon />
        <MasterCardIcon />
      </div>
    );
  }

  const Icon = methodIcons[method];
  return <Icon />;
}

export function PaymentMethod({
  method,
  provider,
  currency,
  className,
}: {
  method: PaymentMethodType;
  provider: PaymentProviderType;
  currency: CurrencyCode;
  className?: string;
}) {
  const t = useTranslations();
  const icon = getMethodIcon(method, currency);
  const {
    method: selected,
    setMethod,
    onSwitch,
    loading,
    setLoading,
  } = usePaymentMethod();

  const handleChecked = async () => {
    if (loading) {
      return;
    }

    setMethod(method);
    if (onSwitch.current) {
      setLoading(true);
      try {
        await onSwitch.current?.(method, provider);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div
      className={cn(
        "flex w-full items-center gap-5 rounded-full py-2.5 pr-2.5 pl-4.5 shadow-[0px_0px_4px_0px_#6D6D6D40]",
        "hover:bg-action-hover hover:cursor-pointer",
        {
          "ring-primary-500 ring ring-inset": selected === method,
          "pointer-events-none": loading,
        },
        className,
      )}
      onClick={handleChecked}
    >
      {icon}
      {t(`v-payment.method.${method}`)}
      <div className="flex-1" />
      <div className="flex h-6 w-6 items-center justify-center">
        <ChevronRightIcon />
      </div>
    </div>
  );
}

interface PaymentMethodContextValue {
  method: PaymentMethodType | null;
  onSwitch: React.RefObject<onSwitchFunc | null>;
  loading: boolean; // loading state of onSwitch.

  setMethod: (method: PaymentMethodType) => void;
  setLoading: (loading: boolean) => void;
}

const PaymentMethodContext = createContext<PaymentMethodContextValue | null>(
  null,
);

export function usePaymentMethod() {
  const context = useContext(PaymentMethodContext);
  if (!context) {
    throw new Error(
      "usePaymentMethod must be used within a PaymentMethodProvider",
    );
  }

  return context;
}

export interface PaymentChannel {
  method: PaymentMethodType;
  provider: PaymentProviderType;
}

export function PaymentMethodProvider({
  methods,
  currency,
  children,
  className,
  onSwitch,
}: {
  methods: PaymentChannel[];
  currency: CurrencyCode;
  children?: React.ReactNode;
  className?: string;
  onSwitch?: (
    method: PaymentMethodType,
    provider: PaymentProviderType,
  ) => Promise<void>;
}) {
  const [method, setMethodState] = useState<PaymentMethodType | null>(null);
  const setMethod = useCallback((method: PaymentMethodType) => {
    setMethodState(method);
  }, []);
  const [loading, setLoadingState] = useState<boolean>(false);
  const setLoading = useCallback((loading: boolean) => {
    setLoadingState(loading);
  }, []);

  const onSwitchRef = useRef<onSwitchFunc>(onSwitch || null);
  useEffect(() => {
    if (onSwitch) {
      onSwitchRef.current = onSwitch;
    }
  }, [onSwitch]);

  return (
    <PaymentMethodContext.Provider
      value={{
        method,
        setMethod,
        onSwitch: onSwitchRef,
        loading,
        setLoading,
      }}
    >
      <div className={cn("flex flex-col gap-3", className)}>
        {methods.map((channel) => (
          <PaymentMethod
            key={channel.method}
            method={channel.method}
            provider={channel.provider}
            currency={currency}
          />
        ))}
      </div>
      {children}
    </PaymentMethodContext.Provider>
  );
}
