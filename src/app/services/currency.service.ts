import { Injectable, inject, signal } from '@angular/core';

import { MockDataService } from './mock-data.service';
import { LoadingService } from './loading.service';

import {
  CurrencyRate,
  ConversionRequest,
  ConversionResult,
  Transaction,
  Currency,
  FilterOptions,
  PaginationOptions,
  CURRENCY_CONFIG,
} from '@models/currency.model';

@Injectable({
  providedIn: 'root',
})
export class CurrencyService {
  private _mockData = inject(MockDataService);
  private _loadingService = inject(LoadingService);

  private _currentRate = signal<CurrencyRate>(this._mockData.getCurrentRate());
  private _transactions = signal<Transaction[]>(
    this._mockData.generateMockTransactions()
  );

  public currentRate = this._currentRate.asReadonly();
  public loading = this._loadingService.loading;

  updateRate(newRate: number): Promise<CurrencyRate> {
    return this._loadingService.withLoading(async () => {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          if (newRate <= 0) {
            reject('Taxa deve ser maior que zero');
            return;
          }

          const updatedRate: CurrencyRate = {
            rate: newRate,
            lastUpdated: new Date().toISOString(),
          };

          this._currentRate.set(updatedRate);
          resolve(updatedRate);
        }, 1000);
      });
    });
  }

  convertCurrency(request: ConversionRequest): Promise<ConversionResult> {
    return this._loadingService.withLoading(async () => {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          const { fromCurrency, toCurrency, amount } = request;
          const currentRate = this._currentRate().rate;
          let convertedAmount: number;

          if (fromCurrency !== Currency.TIBAR) {
            convertedAmount = amount * currentRate;
          } else {
            convertedAmount = amount / currentRate;
          }

          const roundedAmount = Math.round(convertedAmount * 100) / 100;

          if (roundedAmount === 0) {
            reject(
              'O valor informado é muito pequeno e resultaria em 0,00 após a conversão'
            );
            return;
          }

          const result: ConversionResult = {
            fromAmount: amount,
            toAmount: roundedAmount,
            rate: currentRate,
            fromCurrency,
            toCurrency,
          };

          const transaction: Transaction = {
            id: `TXN-${String(Date.now()).slice(-8).padStart(4, '0')}`,
            fromCurrency: request.fromCurrency,
            toCurrency: request.toCurrency,
            fromAmount: request.amount,
            toAmount: result.toAmount,
            rate: result.rate,
            timestamp: new Date().toISOString(),
          };

          const currentTransactions = this._transactions();
          this._transactions.set([transaction, ...currentTransactions]);

          resolve(result);
        }, 2000);
      });
    });
  }

  getTransactions(
    filters?: FilterOptions,
    pagination?: PaginationOptions
  ): Promise<{ transactions: Transaction[]; pagination: PaginationOptions }> {
    return this._loadingService.withLoading(() => {
      return new Promise((resolve) => {
        setTimeout(() => {
          const filteredTransactions = this._applyFilters(
            this._transactions(),
            filters
          );
          const result = this._applyPagination(
            filteredTransactions,
            pagination
          );

          resolve(result);
        }, 600);
      });
    });
  }

  private _applyFilters(
    transactions: Transaction[],
    filters?: FilterOptions
  ): Transaction[] {
    if (!filters) return [...transactions];
    
    return transactions.filter((t) => {
      let dateFromValid = true;
      let dateToValid = true;

      if (filters.dateFrom && filters.dateTo) {
        
        const transactionDate = t.timestamp.split('T')[0];
        const fromDate = filters.dateFrom;
        const toDate = filters.dateTo;

        dateFromValid = transactionDate >= fromDate;
        dateToValid = transactionDate <= toDate;
      }

      const minAmountValid =
        !filters.minAmount || t.fromAmount >= filters.minAmount;
      const maxAmountValid =
        !filters.maxAmount || t.fromAmount <= filters.maxAmount;

      return dateFromValid && dateToValid && minAmountValid && maxAmountValid;
    });
  }

  private _applyPagination(
    transactions: Transaction[],
    pagination?: PaginationOptions
  ) {
    const pageSize = pagination?.pageSize || 10;
    const page = pagination?.page || 1;
    const totalItems = transactions.length;
    const totalPages = Math.ceil(totalItems / pageSize);

    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;

    return {
      transactions: transactions.slice(startIndex, endIndex),
      pagination: { page, pageSize, totalItems, totalPages },
    };
  }

  getCurrencyOptions(): Promise<{ value: Currency; label: string }[]> {
    return Promise.resolve(
      Object.values(Currency)
        .filter((currency) => CURRENCY_CONFIG[currency]?.isActive)
        .map((currency) => ({
          value: currency,
          label: CURRENCY_CONFIG[currency].name,
        }))
    );
  }
}
