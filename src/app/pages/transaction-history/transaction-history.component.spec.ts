import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { Dialog } from '@angular/cdk/dialog';
import localePt from '@angular/common/locales/pt';
import { registerLocaleData } from '@angular/common';

import { TransactionHistoryComponent } from './transaction-history.component';
import { CurrencyService } from '@services/currency.service';
import { MockDataService } from '@services/mock-data.service';
import {
  Currency,
  Transaction,
  PaginationOptions,
} from '@models/currency.model';
import { ToastrService } from 'ngx-toastr';
import { TransactionDetailModalComponent } from './transaction-detail-modal/transaction-detail-modal.component';

registerLocaleData(localePt, 'pt-BR');

describe('TransactionHistoryComponent', () => {
  let component: TransactionHistoryComponent;
  let fixture: ComponentFixture<TransactionHistoryComponent>;
  let mockCurrencyService: jasmine.SpyObj<CurrencyService>;
  let mockToastrService: jasmine.SpyObj<ToastrService>;
  let mockDialogService: jasmine.SpyObj<Dialog>;
  let mockDataService: MockDataService;

  const mockTransactions: Transaction[] = [
    {
      id: 'TXN-001',
      fromCurrency: Currency.OURO_REAL,
      toCurrency: Currency.TIBAR,
      fromAmount: 100,
      toAmount: 250,
      rate: 2.5,
      timestamp: '2025-08-15T10:30:00',
    },
    {
      id: 'TXN-002',
      fromCurrency: Currency.TIBAR,
      toCurrency: Currency.OURO_REAL,
      fromAmount: 500,
      toAmount: 200,
      rate: 2.5,
      timestamp: '2025-08-16T14:45:00',
    },
  ];

  const mockPagination: PaginationOptions = {
    page: 1,
    pageSize: 10,
    totalItems: 2,
    totalPages: 1,
  };

  beforeEach(async () => {
    const currencyServiceSpy = jasmine.createSpyObj(
      'CurrencyService',
      ['getTransactions']
    );

    const dialogServiceSpy = jasmine.createSpyObj('Dialog', ['open']);
    const toastrServiceSpy = jasmine.createSpyObj('ToastrService', ['warning', 'error']);
    currencyServiceSpy.getTransactions.and.returnValue(Promise.resolve({
      transactions: mockTransactions,
      pagination: mockPagination,
    }));

    await TestBed.configureTestingModule({
      imports: [
        TransactionHistoryComponent,
        ReactiveFormsModule,
        NoopAnimationsModule,
      ],
      providers: [
        { provide: CurrencyService, useValue: currencyServiceSpy },
        { provide: Dialog, useValue: dialogServiceSpy },
        { provide: ToastrService, useValue: toastrServiceSpy },
        MockDataService,
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TransactionHistoryComponent);
    component = fixture.componentInstance;
    mockCurrencyService = TestBed.inject(
      CurrencyService
    ) as jasmine.SpyObj<CurrencyService>;
    mockDialogService = TestBed.inject(Dialog) as jasmine.SpyObj<Dialog>;
    mockToastrService = TestBed.inject(
      ToastrService
    ) as jasmine.SpyObj<ToastrService>;
    mockDataService = TestBed.inject(MockDataService);

    fixture.detectChanges();
  });

  it('should: create', () => {
    expect(component).toBeTruthy();
  });

  it('should: initialize filter form', () => {
    expect(component.filterForm).toBeTruthy();
    expect(component.filterForm.controls.dateFrom).toBeTruthy();
    expect(component.filterForm.controls.dateTo).toBeTruthy();
    expect(component.filterForm.controls.minAmount).toBeTruthy();
    expect(component.filterForm.controls.maxAmount).toBeTruthy();
  });

  it('should: load transactions on init', async () => {
    await fixture.whenStable();
    expect(mockCurrencyService.getTransactions).toHaveBeenCalled();
    expect(component.transactions()).toEqual(mockTransactions);
    expect(component.pagination()).toEqual(mockPagination);
  });

  describe('Filter Management', () => {
    it('should: show a warning if dateFrom is after dateTo and not call loadTransactions', async () => {
      component.filterForm.patchValue({
        dateFrom: '2025-08-20',
        dateTo: '2025-08-15',
      });
      spyOn(component, 'loadTransactions');

      component.handleFilters();

      expect(mockToastrService.warning).toHaveBeenCalledWith(
        'A data de início não pode ser posterior à data de fim.'
      );
      expect(component.loadTransactions).not.toHaveBeenCalled();
    });

    it('should: show a warning if minAmount is greater than maxAmount and not call loadTransactions', async () => {
      component.filterForm.patchValue({
        minAmount: 500,
        maxAmount: 100,
      });
      spyOn(component, 'loadTransactions');

      component.handleFilters();

      expect(mockToastrService.warning).toHaveBeenCalledWith(
        'O valor mínimo não pode ser maior que o valor máximo'
      );
      expect(component.loadTransactions).not.toHaveBeenCalled();
    });

    it('should: reset pagination page to 1 and call loadTransactions if filters are valid', async () => {
      component.filterForm.patchValue({
        dateFrom: '2025-08-10',
        dateTo: '2025-08-20',
        minAmount: 10,
        maxAmount: 500,
      });
      spyOn(component, 'loadTransactions');

      component.handleFilters();

      expect(component.loadTransactions).toHaveBeenCalled();
      expect(mockToastrService.warning).not.toHaveBeenCalled();
    });

    it('should: clear filters and reset form values', async () => {
      component.filterForm.patchValue({
        dateFrom: '2025-01-15',
        minAmount: 50,
      });
      spyOn(component, 'loadTransactions');

      component.handleClearFilters();

      expect(component.filterForm.controls.dateFrom.value).toBeNull();
      expect(component.filterForm.controls.minAmount.value).toBeNull();
      expect(component.loadTransactions).toHaveBeenCalled();
    });
  });

  describe('Pagination', () => {
    it('should: handle page change', async () => {
      spyOn(component, 'loadTransactions');
      const newPage = 2;

      component.handlePageChange(newPage);

      expect(component.pagination().page).toBe(newPage);
      expect(component.loadTransactions).toHaveBeenCalled();
    });
  });

  describe('Transaction Detail Modal', () => {
    it('should: open transaction detail modal', () => {
      const transaction = mockTransactions[0];

      component.openTransactionDetail(transaction);

      expect(mockDialogService.open).toHaveBeenCalledWith(
        TransactionDetailModalComponent,
        {
          data: transaction,
          width: '100%',
          maxWidth: '90vw',
          disableClose: true,
        }
      );
    });
  });

  describe('Error Handling', () => {
    it('should: handle error when loading transactions', async () => {
      mockCurrencyService.getTransactions.and.returnValue(Promise.reject('Erro ao carregar'));
      
      await component.loadTransactions();

      expect(mockToastrService.error).toHaveBeenCalledWith('Erro ao carregar transações');
    });
  });
});
