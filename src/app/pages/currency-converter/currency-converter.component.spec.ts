import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { ToastrService } from 'ngx-toastr';
import { Dialog } from '@angular/cdk/dialog';

import { CurrencyConverterComponent } from './currency-converter.component';
import { CurrencyService } from '@services/currency.service';
import { MockDataService } from '@services/mock-data.service';
import {
  Currency,
  CurrencyRate,
  ConversionResult,
} from '@models/currency.model';

import localePt from '@angular/common/locales/pt';
import { registerLocaleData } from '@angular/common';

registerLocaleData(localePt, 'pt-BR');

describe('CurrencyConverterComponent', () => {
  let component: CurrencyConverterComponent;
  let fixture: ComponentFixture<CurrencyConverterComponent>;
  let mockCurrencyService: jasmine.SpyObj<CurrencyService>;
  let mockToastrService: jasmine.SpyObj<ToastrService>;
  let mockDialogService: jasmine.SpyObj<Dialog>;
  let mockDataService: MockDataService;

  const mockRate: CurrencyRate = {
    rate: 2.5,
    lastUpdated: new Date().toISOString(),
  };

  const mockCurrencyOptions = [
    { value: Currency.OURO_REAL, label: 'Ouro Real' },
    { value: Currency.TIBAR, label: 'Tibar' },
    { value: Currency.DOLAR, label: 'Dólar' },
    { value: Currency.EURO, label: 'Euro' },
  ];

  beforeEach(async () => {
    const currencyServiceSpy = jasmine.createSpyObj(
      'CurrencyService',
      ['convertCurrency', 'getCurrencyOptions'],
      {
        currentRate: mockRate,
      }
    );

    const toastrServiceSpy = jasmine.createSpyObj('ToastrService', [
      'success',
      'error',
      'warning',
    ]);

    const dialogServiceSpy = jasmine.createSpyObj('Dialog', ['open']);

    // Mock das promises
    currencyServiceSpy.getCurrencyOptions.and.returnValue(
      Promise.resolve(mockCurrencyOptions)
    );
    currencyServiceSpy.convertCurrency.and.returnValue(
      Promise.resolve({
        fromAmount: 100,
        toAmount: 250,
        rate: 2.5,
        fromCurrency: Currency.OURO_REAL,
        toCurrency: Currency.TIBAR,
      })
    );

    await TestBed.configureTestingModule({
      imports: [
        CurrencyConverterComponent,
        ReactiveFormsModule,
        NoopAnimationsModule,
      ],
      providers: [
        { provide: CurrencyService, useValue: currencyServiceSpy },
        { provide: ToastrService, useValue: toastrServiceSpy },
        { provide: Dialog, useValue: dialogServiceSpy },
        MockDataService,
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CurrencyConverterComponent);
    component = fixture.componentInstance;
    mockCurrencyService = TestBed.inject(
      CurrencyService
    ) as jasmine.SpyObj<CurrencyService>;
    mockToastrService = TestBed.inject(
      ToastrService
    ) as jasmine.SpyObj<ToastrService>;
    mockDialogService = TestBed.inject(Dialog) as jasmine.SpyObj<Dialog>;
    mockDataService = TestBed.inject(MockDataService);

    fixture.detectChanges();
  });

  it('should: create', () => {
    expect(component).toBeTruthy();
  });

  it('should: initialize with default form values', () => {
    expect(component.conversionForm.controls.fromCurrency.value).toBe(
      Currency.OURO_REAL
    );
    expect(component.conversionForm.controls.toCurrency.value).toBe(
      Currency.TIBAR
    );
    expect(component.conversionForm.controls.amount.value).toBe(1);
  });

  it('should: load current rate on init', async () => {
    await fixture.whenStable();
    expect(component.currentRate()).toEqual(mockRate);
  });

  it('should: load currency options on init', async () => {
    await fixture.whenStable();
    expect(component.currenciesOptions()).toEqual(mockCurrencyOptions);
  });

  describe('Currency Validation', () => {
    it('should: prevent same currency selection', () => {
      component.conversionForm.patchValue({
        fromCurrency: Currency.OURO_REAL,
        toCurrency: Currency.OURO_REAL,
      });
      fixture.detectChanges();

      expect(component.conversionForm.controls.fromCurrency.value).toBe(
        Currency.OURO_REAL
      );
      expect(component.conversionForm.controls.toCurrency.value).toBe(
        Currency.OURO_REAL
      );
    });
  });

  describe('Form Validation', () => {
    it('should: validate required amount', () => {
      component.conversionForm.patchValue({ amount: null });
      component.conversionForm.markAllAsTouched();

      expect(
        component.conversionForm.controls.amount.hasError('required')
      ).toBe(true);
    });

    it('should: validate minimum amount', () => {
      component.conversionForm.patchValue({ amount: 0 });
      component.conversionForm.markAllAsTouched();

      expect(component.conversionForm.controls.amount.hasError('min')).toBe(
        true
      );
    });

    it('should: validate maximum amount', () => {
      component.conversionForm.patchValue({ amount: 10000 });
      component.conversionForm.markAllAsTouched();

      expect(component.conversionForm.controls.amount.hasError('max')).toBe(
        true
      );
    });
  });

  describe('Currency Conversion', () => {
    it('should: convert currency successfully', async () => {
      const mockResult: ConversionResult = {
        fromAmount: 100,
        toAmount: 250,
        rate: 2.5,
        fromCurrency: Currency.OURO_REAL,
        toCurrency: Currency.TIBAR,
      };

      mockCurrencyService.convertCurrency.and.returnValue(
        Promise.resolve(mockResult)
      );

      component.conversionForm.patchValue({
        fromCurrency: Currency.OURO_REAL,
        toCurrency: Currency.TIBAR,
        amount: 100,
      });

      await component.handleConvert();

      expect(mockCurrencyService.convertCurrency).toHaveBeenCalled();
      expect(component.conversionResult()).toEqual(mockResult);
      expect(mockToastrService.success).toHaveBeenCalledWith(
        'Conversão realizada com sucesso!'
      );
    });

    it('should: not convert when form is invalid', async () => {
      component.conversionForm.patchValue({ amount: -1 });
      await component.handleConvert();

      expect(mockCurrencyService.convertCurrency).not.toHaveBeenCalled();
      expect(mockToastrService.warning).toHaveBeenCalledWith(
        'Por favor, corrija os erros no formulário antes de continuar.'
      );
    });

    it('should: not convert when currencies are the same', async () => {
      component.conversionForm.patchValue({
        fromCurrency: Currency.OURO_REAL,
        toCurrency: Currency.OURO_REAL,
        amount: 100,
      });

      await component.handleConvert();

      expect(mockCurrencyService.convertCurrency).not.toHaveBeenCalled();
      expect(mockToastrService.warning).toHaveBeenCalledWith(
        'Por favor, selecione duas moedas diferentes para realizar a conversão.'
      );
    });

    it('should: handle conversion error', async () => {
      mockCurrencyService.convertCurrency.and.returnValue(
        Promise.reject('Erro na conversão')
      );

      component.conversionForm.patchValue({
        fromCurrency: Currency.OURO_REAL,
        toCurrency: Currency.TIBAR,
        amount: 100,
      });

      await component.handleConvert();

      expect(mockToastrService.error).toHaveBeenCalledWith('Erro na conversão');
    });
  });

  describe('Currency Swap', () => {
    it('should: swap currencies', () => {
      component.conversionForm.patchValue({
        fromCurrency: Currency.OURO_REAL,
        toCurrency: Currency.TIBAR,
      });

      component.handleSwapCurrencies();

      expect(component.conversionForm.controls.fromCurrency.value).toBe(
        Currency.TIBAR
      );
      expect(component.conversionForm.controls.toCurrency.value).toBe(
        Currency.OURO_REAL
      );
    });
  });

  describe('Update Rate Modal', () => {
    it('should: open update rate modal', () => {
      component.handleOpenUpdateRateModal();
      expect(mockDialogService.open).toHaveBeenCalled();
    });
  });
});
