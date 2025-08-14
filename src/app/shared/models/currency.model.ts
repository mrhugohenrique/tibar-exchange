export interface CurrencyRate {
  rate: number;
  lastUpdated: string;
}

export interface Transaction {
  id: string;
  fromCurrency: Currency;
  toCurrency: Currency;
  fromAmount: number;
  toAmount: number;
  rate: number;
  timestamp: string;
}

export interface ConversionRequest {
  fromCurrency: Currency;
  toCurrency: Currency;
  amount: number;
}

export interface ConversionResult {
  fromAmount: number;
  toAmount: number;
  rate: number;
  fromCurrency: Currency;
  toCurrency: Currency;
}

export enum Currency {
  OURO_REAL = 'OURO_REAL',
  TIBAR = 'TIBAR',
  DOLAR = 'DOLAR',
}

export interface CurrencyInfo {
  code: Currency;
  name: string;
  isActive: boolean;
}

export const CURRENCY_CONFIG: Record<Currency, CurrencyInfo> = {
  [Currency.OURO_REAL]: {
    code: Currency.OURO_REAL,
    name: 'Ouro Real',
    isActive: true,
  },
  [Currency.TIBAR]: {
    code: Currency.TIBAR,
    name: 'Tibar',
    isActive: true,
  },
  [Currency.DOLAR]: {
    code: Currency.DOLAR,
    name: 'Dólar',
    isActive: false,
  },
};

export interface FilterOptions {
  fromCurrency?: Currency;
  toCurrency?: Currency;
  dateFrom?: string;
  dateTo?: string;
  minAmount?: number;
  maxAmount?: number;
}

export interface SelectOption {
  value: Currency;
  label: string;
}

export interface PaginationOptions {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}
