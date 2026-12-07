import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { ToastrService } from 'ngx-toastr';
import { Dialog, DialogRef } from '@angular/cdk/dialog';
import { signal } from '@angular/core';
import { of } from 'rxjs';

import { CurrencyConverterComponent } from './currency-converter.component';
import { CurrencyService } from '@services/currency.service';
import { LoadingService } from '@services/loading.service';
import {
  Currency,
  CurrencyRate,
  ConversionResult,
  CURRENCY_CONFIG,
} from '@models/currency.model';

describe('CurrencyConverterComponent', () => {
  let component: CurrencyConverterComponent;
  let fixture: ComponentFixture<CurrencyConverterComponent>;
  let mockCurrencyService: jasmine.SpyObj<CurrencyService>;
  let mockToastrService: jasmine.SpyObj<ToastrService>;
  let mockDialogService: jasmine.SpyObj<Dialog>;
  let mockLoadingService: jasmine.SpyObj<LoadingService>;
  let formBuilder: FormBuilder;

  const mockRate: CurrencyRate = {
    rate: 2.5,
    lastUpdated: '2025-08-15T10:30:00',
  };

  beforeEach(async () => {
    const currencyServiceSpy = jasmine.createSpyObj(
      'CurrencyService',
      ['convertCurrency', 'getCurrencyOptions'],
      {
        currentRate: signal(mockRate),
      }
    );

    const toastrServiceSpy = jasmine.createSpyObj('ToastrService', [
      'success',
      'error',
      'warning',
    ]);

    const dialogServiceSpy = jasmine.createSpyObj('Dialog', ['open']);
    const loadingServiceSpy = jasmine.createSpyObj(
      'LoadingService',
      ['withLoading'],
      {
        loading: signal(false),
      }
    );

    currencyServiceSpy.getCurrencyOptions.and.returnValue(
      Promise.resolve(CURRENCY_CONFIG )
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

    loadingServiceSpy.withLoading.and.callFake(
      async (fn: () => Promise<void>) => {
        await fn();
      }
    );

    await TestBed.configureTestingModule({
      imports: [
        CurrencyConverterComponent,
        ReactiveFormsModule,
        NoopAnimationsModule,
      ],
      providers: [
        FormBuilder,
        { provide: CurrencyService, useValue: currencyServiceSpy },
        { provide: ToastrService, useValue: toastrServiceSpy },
        { provide: Dialog, useValue: dialogServiceSpy },
        { provide: LoadingService, useValue: loadingServiceSpy },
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
    mockLoadingService = TestBed.inject(
      LoadingService
    ) as jasmine.SpyObj<LoadingService>;
    formBuilder = TestBed.inject(FormBuilder);

    component.conversionForm = formBuilder.group({
      fromCurrency: [Currency.OURO_REAL, Validators.required],
      toCurrency: [Currency.TIBAR, Validators.required],
      amount: [
        1,
        [Validators.required, Validators.min(1), Validators.max(9999.99)],
      ],
    });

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
    expect(component.currenciesOptions()).toEqual(CURRENCY_CONFIG);
  });

  describe('Form Validation', () => {
    it('should: validate required amount', () => {
      component.conversionForm.controls.amount.setValue(null);
      component.conversionForm.controls.amount.markAllAsTouched();

      expect(
        component.conversionForm.controls.amount.hasError('required')
      ).toBe(true);
    });

    it('should: validate minimum amount', () => {
      component.conversionForm.controls.amount.setValue(0);
      component.conversionForm.controls.amount.markAllAsTouched();

      expect(component.conversionForm.controls.amount.hasError('min')).toBe(
        true
      );
    });

    it('should: validate maximum amount', () => {
      component.conversionForm.controls.amount.setValue(10000);
      component.conversionForm.controls.amount.markAllAsTouched();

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
      component.conversionForm.controls.amount.setValue(-1);
      component.conversionForm.markAllAsTouched();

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
    it('should: open update rate modal and re-initialize component on close', async () => {
      jasmine.createSpyObj('DialogRef', ['close']);
      mockDialogService.open.and.returnValue({
        closed: of(true),
      } as DialogRef<any, any>);

      const initializeComponentSpy = spyOn(
        component as any,
        '_initializeComponent'
      );
      initializeComponentSpy.and.returnValue(Promise.resolve());

      component.handleOpenUpdateRateModal();

      expect(mockDialogService.open).toHaveBeenCalled();

      await fixture.whenStable();
      expect(initializeComponentSpy).toHaveBeenCalled();
    });
  });
});
