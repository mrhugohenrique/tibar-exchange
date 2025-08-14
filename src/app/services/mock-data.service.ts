import { Injectable } from '@angular/core';
import { CurrencyRate, Transaction } from '@models/currency.model';
import { MOCK_TRANSACTIONS } from '../data/database';

@Injectable({
  providedIn: 'root',
})
export class MockDataService {
  private readonly _INITIAL_RATE = 2.5; // 1 Ouro Real = 2.5 Tibares

  getCurrentRate(): CurrencyRate {
    return {
      rate: this._INITIAL_RATE,
      lastUpdated: new Date().toISOString(),
    };
  }

  generateMockTransactions(): Transaction[] {
    return [...MOCK_TRANSACTIONS].sort(
      (a, b) => Number(b.id.replace('TXN-', '')) - Number(a.id.replace('TXN-', ''))
    );
  }
}
