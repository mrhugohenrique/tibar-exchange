import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
} from '@angular/forms';

import { CurrencyService } from '@services/currency.service';
import { TransactionDetailModalComponent } from './transaction-detail-modal/transaction-detail-modal.component';
import {
  Transaction,
  Currency,
  FilterOptions,
  PaginationOptions,
  CURRENCY_CONFIG,
} from '@models/currency.model';
import { TransactionInterface } from './transaction-history.interface';
import { Dialog } from '@angular/cdk/dialog';
import { ToastrService } from 'ngx-toastr';
import { PaginatedTableComponent } from '@components/paginated-table/paginated-table.component';
import { TableColumn } from '@interfaces/paginated-table.interface';
import { LoadingService } from '@services/loading.service';
import { NumericDecimalDirective } from '@directives/numeric-decimal.directive';

@Component({
  selector: 'app-transaction-history',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    PaginatedTableComponent,
    NumericDecimalDirective,
  ],
  templateUrl: './transaction-history.component.html',
})
export class TransactionHistoryComponent implements OnInit {
  private readonly _fb = inject(FormBuilder);
  private readonly _currencyService = inject(CurrencyService);
  private readonly _toastr = inject(ToastrService);
  private readonly _dialog = inject(Dialog);
  private readonly _loadingService = inject(LoadingService);

  private _transactions = signal<Transaction[]>([]);
  private _pagination = signal<PaginationOptions>({
    page: 1,
    pageSize: 10,
    totalItems: 0,
    totalPages: 0,
  });

  public transactions = this._transactions.asReadonly();
  public pagination = this._pagination.asReadonly();
  public loading = this._loadingService.loading;

  public tableConfig = computed(() => ({
    columns: this._getColumns(),
    data: this._transactions(),
    pagination: this._pagination(),
    loading: this._loadingService.loading(),
    showPagination: true,
    responsive: true,
  }));

  filterForm: FormGroup<TransactionInterface> =
    this._fb.group<TransactionInterface>({
      dateFrom: this._fb.control(null),
      dateTo: this._fb.control(null),
      minAmount: this._fb.control(null),
      maxAmount: this._fb.control(null),
    });

  ngOnInit() {
    this.loadTransactions();
  }

  private _getColumns(): TableColumn[] {
    return [
      { key: 'id', label: 'ID', type: 'text' },
      {
        key: 'fromCurrency',
        label: 'Moeda de Origem',
        type: 'text',
        formatter: (value: Currency) => this.formatCurrencyName(value),
      },
      {
        key: 'toCurrency',
        label: 'Moeda de Destino',
        type: 'text',
        formatter: (value: Currency) => this.formatCurrencyName(value),
      },
      { key: 'fromAmount', label: 'Valor', type: 'number' },
      { key: 'timestamp', label: 'Data e Hora', type: 'date' },
    ];
  }

  async loadTransactions() {
    const filters = this._buildFilters();

    try {
      const result = await this._currencyService.getTransactions(
        filters,
        this._pagination()
      );
      this._transactions.set(result.transactions);
      this._pagination.set(result.pagination);
    } catch (error) {
      this._toastr.error('Erro ao carregar transações');
    }
  }

  private _buildFilters(): FilterOptions {
    const formValue = this.filterForm.value;

    return <FilterOptions>{
      ...(formValue.dateFrom && { dateFrom: formValue.dateFrom }),
      ...(formValue.dateTo && { dateTo: formValue.dateTo }),
      ...(formValue.minAmount && { minAmount: formValue.minAmount }),
      ...(formValue.maxAmount && { maxAmount: formValue.maxAmount }),
    };
  }

  handleFilters() {
    const formValue = this.filterForm.value;
    const dateFrom = formValue.dateFrom;
    const dateTo = formValue.dateTo;

    if (dateFrom && dateTo && dateFrom > dateTo) {
      this._toastr.warning(
        'A data de início não pode ser posterior à data de fim.'
      );
      return;
    }

    if (
      formValue.minAmount &&
      formValue.maxAmount &&
      formValue.minAmount > formValue.maxAmount
    ) {
      this._toastr.warning(
        'O valor mínimo não pode ser maior que o valor máximo'
      );
      return;
    }

    this._pagination.update((p) => ({ ...p, page: 1 }));
    this.loadTransactions();
  }

  handleClearFilters() {
    this.filterForm.reset();
    this._pagination.update((p) => ({ ...p, page: 1 }));
    this.loadTransactions();
  }

  handlePageChange(page: number) {
    this._pagination.update((p) => ({ ...p, page }));
    this.loadTransactions();
  }

  formatCurrencyName(currencyCode: Currency): string {
    return CURRENCY_CONFIG[currencyCode]?.name || currencyCode;
  }

  openTransactionDetail(transaction: Transaction) {
    this._dialog.open(TransactionDetailModalComponent, {
      data: transaction,
      width: '100%',
      maxWidth: '90vw',
      disableClose: true,
    });
  }
}
