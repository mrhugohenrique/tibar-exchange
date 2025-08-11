import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MockDataService } from '../../../services/mock-data.service';
import { Currency, Transaction } from '../../../models/currency.model';
import { Subject } from 'rxjs';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { formatDateTime } from '../../../utils/data.utils';

@Component({
  standalone: true,
  imports: [CommonModule],
  templateUrl: './transaction-detail-modal.component.html',
})
export class TransactionDetailModalComponent implements OnInit, OnDestroy {
  private readonly _destroy$ = new Subject<void>();

  private readonly _mockDataService = inject(MockDataService);
  private readonly _dialogRef = inject(DialogRef);
  private readonly _data = inject(DIALOG_DATA) as Transaction;
  formatDateTime = formatDateTime

  transaction: Transaction | null = null;
  ngOnInit(): void {
    if (this._data) {
      this.transaction = this._data;
    } else {
      this.handleClose();
    }
  }

  handleClose() {
    this._dialogRef.close();
  }

  getCurrencyName(currency: Currency): string {
    return this._mockDataService.getCurrencyName(currency);
  }
  ngOnDestroy() {
    this._destroy$.next();
    this._destroy$.complete();
  }
}
