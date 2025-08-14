import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  Validators,
} from '@angular/forms';
import { ToastrService } from 'ngx-toastr';

import { CurrencyService } from '@services/currency.service';
import {
  Currency,
  CurrencyRate,
  ConversionRequest,
  ConversionResult,
  SelectOption,
} from '@models/currency.model';
import { CurrencyConverterInterface } from './currency-converter.interface';
import { Dialog } from '@angular/cdk/dialog';
import { NumericDecimalDirective } from '@directives/numeric-decimal.directive';
import { FormatCurrencyNamePipe } from '@pipes/format-currency-name.pipe';
import { UpdateRateModalComponent } from './update-rate-modal/update-rate-modal.component';
import { LoadingService } from '@services/loading.service';
import { take } from 'rxjs';

@Component({
  selector: 'app-currency-converter',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NumericDecimalDirective,
    FormatCurrencyNamePipe,
  ],
  templateUrl: './currency-converter.component.html',
})
export class CurrencyConverterComponent implements OnInit {
  private readonly _fb = inject(FormBuilder);
  private readonly _currencyService = inject(CurrencyService);
  private readonly _toastr = inject(ToastrService);
  private readonly _dialog = inject(Dialog);
  private readonly _loadingService = inject(LoadingService);

  private _currentRate = signal<CurrencyRate | null>(null);
  private _conversionResult = signal<ConversionResult | null>(null);
  private _currenciesOptions = signal<SelectOption[]>([]);

  public currentRate = this._currentRate.asReadonly();
  public conversionResult = this._conversionResult.asReadonly();
  public currenciesOptions = this._currenciesOptions.asReadonly();
  public loading = this._loadingService.loading;

  readonly CURRENCY = Currency;

  conversionForm = this._fb.group<CurrencyConverterInterface>({
    fromCurrency: this._fb.control(Currency.OURO_REAL, Validators.required),
    toCurrency: this._fb.control<Currency>(Currency.TIBAR, Validators.required),
    amount: this._fb.control<number>(1, [
      Validators.required,
      Validators.min(1),
      Validators.max(9999.99),
    ]),
  });

  ngOnInit(): void {
    this._initializeComponent();
  }

  private async _initializeComponent(): Promise<void> {
    this._currentRate.set(this._currencyService.currentRate());

    try {
      const options = await this._currencyService.getCurrencyOptions();
      this._currenciesOptions.set(options);
    } catch (error) {
      this._toastr.error('Erro ao carregar opções de moedas');
    }
  }

  async handleConvert() {
    this.conversionForm.markAllAsTouched();
    const { fromCurrency, toCurrency } = this.conversionForm.value;

    if (this.conversionForm.invalid) {
      this._toastr.warning(
        'Por favor, corrija os erros no formulário antes de continuar.'
      );
      return;
    }

    if (fromCurrency === toCurrency) {
      this._toastr.warning(
        'Por favor, selecione duas moedas diferentes para realizar a conversão.'
      );
      return;
    }

    if (this.conversionForm.valid) {
      const request = this.conversionForm.getRawValue() as ConversionRequest;

      try {
        const result = await this._currencyService.convertCurrency(request);
        this._conversionResult.set(result);
        this._toastr.success('Conversão realizada com sucesso!');
      } catch (error) {
        this._toastr.error(
          typeof error === 'string' ? error : 'Erro ao realizar a conversão'
        );
      }
    }
  }

  handleSwapCurrencies(): void {
    const fromCurrency = this.conversionForm.controls.fromCurrency.value;
    const toCurrency = this.conversionForm.controls.toCurrency.value;

    this.conversionForm.patchValue({
      fromCurrency: toCurrency,
      toCurrency: fromCurrency,
    });
  }

  handleOpenUpdateRateModal() {
    this._dialog
      .open(UpdateRateModalComponent, {
        data: this._currentRate(),
        width: '100%',
        maxWidth: '90vw',
        disableClose: true,
      })
      .closed.pipe(take(1))
      .subscribe(() => {
        this._initializeComponent();
      });
  }
}
