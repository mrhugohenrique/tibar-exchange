import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

import { Transaction } from '@models/currency.model';
import { Subject } from 'rxjs';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { FormatCurrencyNamePipe } from '@pipes/format-currency-name.pipe';

@Component({
  standalone: true,
  imports: [CommonModule, FormatCurrencyNamePipe],
  templateUrl: './transaction-detail-modal.component.html',
})
export class TransactionDetailModalComponent implements OnInit, OnDestroy {
  private readonly _destroy$ = new Subject<void>();

  private readonly _dialogRef = inject(DialogRef);
  private readonly _data = inject(DIALOG_DATA) as Transaction;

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

  ngOnDestroy() {
    this._destroy$.next();
    this._destroy$.complete();
  }
}
