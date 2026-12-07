import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  ReactiveFormsModule,
  FormBuilder,
  Validators,
  FormControl,
  FormGroup,
} from '@angular/forms';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { ToastrService } from 'ngx-toastr';
import { DialogRef } from '@angular/cdk/dialog';
import { signal } from '@angular/core';

import { UpdateRateModalComponent } from './update-rate-modal.component';
import { CurrencyService } from '@services/currency.service';
import { CurrencyRate } from '@models/currency.model';
import { LoadingService } from '@services/loading.service';

describe('UpdateRateModalComponent', () => {
  let component: UpdateRateModalComponent;
  let fixture: ComponentFixture<UpdateRateModalComponent>;
  let mockCurrencyService: jasmine.SpyObj<CurrencyService>;
  let mockToastrService: jasmine.SpyObj<ToastrService>;
  let mockDialogRef: jasmine.SpyObj<DialogRef>;
  let mockLoadingService: jasmine.SpyObj<LoadingService>;
  let formBuilder: FormBuilder;

  const mockRate: CurrencyRate = {
    rate: 2.5,
    lastUpdated: '2025-08-15T10:30:00',
  };

  beforeEach(async () => {
    const currencyServiceSpy = jasmine.createSpyObj(
      'CurrencyService',
      ['updateRate'],
      {
        currentRate: signal(mockRate),
      }
    );

    const toastrServiceSpy = jasmine.createSpyObj('ToastrService', [
      'success',
      'warning',
      'error',
    ]);

    const dialogRefSpy = jasmine.createSpyObj('DialogRef', ['close']);
    const loadingServiceSpy = jasmine.createSpyObj(
      'LoadingService',
      ['withLoading'],
      {
        loading: signal(false),
      }
    );

    loadingServiceSpy.withLoading.and.callFake(
      async (fn: () => Promise<void>) => {
        await fn();
      }
    );

    await TestBed.configureTestingModule({
      imports: [
        UpdateRateModalComponent,
        ReactiveFormsModule,
        NoopAnimationsModule,
      ],
      providers: [
        FormBuilder,
        { provide: CurrencyService, useValue: currencyServiceSpy },
        { provide: ToastrService, useValue: toastrServiceSpy },
        { provide: DialogRef, useValue: dialogRefSpy },
        { provide: LoadingService, useValue: loadingServiceSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(UpdateRateModalComponent);
    component = fixture.componentInstance;
    mockCurrencyService = TestBed.inject(
      CurrencyService
    ) as jasmine.SpyObj<CurrencyService>;
    mockToastrService = TestBed.inject(
      ToastrService
    ) as jasmine.SpyObj<ToastrService>;
    mockDialogRef = TestBed.inject(DialogRef) as jasmine.SpyObj<DialogRef>;
    mockLoadingService = TestBed.inject(
      LoadingService
    ) as jasmine.SpyObj<LoadingService>;
    formBuilder = TestBed.inject(FormBuilder);

    component.rateForm = formBuilder.group({
      newRate: new FormControl<number | null>(null, [
        Validators.required,
        Validators.min(0.01),
        Validators.max(9999.99),
      ]),
    });

    fixture.detectChanges();
  });

  it('should: create', () => {
    expect(component).toBeTruthy();
  });

  it('should: initialize rate form with validation', () => {
    expect(component.rateForm).toBeTruthy();
    expect(component.rateForm.controls.newRate.hasError('required')).toBe(true);
  });

  describe('Form Validation', () => {
    it('should: validate required new rate', () => {
      component.rateForm.controls.newRate.setValue(null);
      component.rateForm.controls.newRate.markAsTouched();

      expect(component.rateForm.controls.newRate.hasError('required')).toBe(
        true
      );
    });

    it('should: accept valid rate', () => {
      component.rateForm.controls.newRate.setValue(3.0);

      expect(component.rateForm.controls.newRate.valid).toBe(true);
    });

    it('should: fail with value less than 0.01', () => {
      component.rateForm.controls.newRate.setValue(0);

      expect(component.rateForm.controls.newRate.hasError('min')).toBe(true);
    });

    it('should: fail with value greater than 9999.99', () => {
      component.rateForm.controls.newRate.setValue(10000);

      expect(component.rateForm.controls.newRate.hasError('max')).toBe(true);
    });
  });

  describe('Rate Update', () => {
    it('should: update rate successfully', async () => {
      const newRate = 3.0;
      const updatedRate: CurrencyRate = { ...mockRate, rate: newRate };

      mockCurrencyService.updateRate.and.returnValue(
        Promise.resolve(updatedRate)
      );
      component.rateForm.controls.newRate.setValue(newRate);

      await component.handleSubmit();

      expect(mockLoadingService.withLoading).toHaveBeenCalled();
      expect(mockCurrencyService.updateRate).toHaveBeenCalledWith(newRate);
      expect(mockToastrService.success).toHaveBeenCalledWith(
        'Taxa atualizada com sucesso'
      );
      expect(mockDialogRef.close).toHaveBeenCalledWith(true);
    });

    it('should: handle update error', async () => {
      const newRate = 3.0;
      mockCurrencyService.updateRate.and.returnValue(
        Promise.reject('Erro na atualização')
      );
      component.rateForm.controls.newRate.setValue(newRate);

      await component.handleSubmit();

      expect(mockLoadingService.withLoading).toHaveBeenCalled();
      expect(mockCurrencyService.updateRate).toHaveBeenCalledWith(newRate);
      expect(mockToastrService.success).not.toHaveBeenCalled();
      expect(mockToastrService.error).toHaveBeenCalledWith(
        'Erro ao atualizar a taxa. Tente novamente mais tarde.'
      );
      expect(mockDialogRef.close).not.toHaveBeenCalled();
    });

    it('should: not update when form is invalid', async () => {
      component.rateForm.controls.newRate.setValue(-1);
      component.rateForm.markAllAsTouched();

      await component.handleSubmit();

      expect(mockCurrencyService.updateRate).not.toHaveBeenCalled();
      expect(mockToastrService.warning).toHaveBeenCalledWith(
        'Por favor, corrija os erros no formulário'
      );
      expect(mockLoadingService.withLoading).not.toHaveBeenCalled();
    });
  });
});
