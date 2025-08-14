import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
  FormControl,
} from '@angular/forms';
import { ToastrService } from 'ngx-toastr';

import { DialogRef } from '@angular/cdk/dialog';
import { CurrencyService } from '@services/currency.service';
import { NumericDecimalDirective } from '@directives/numeric-decimal.directive';
import { CurrencyRate } from '@models/currency.model';
import { LoadingService } from '@services/loading.service';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NumericDecimalDirective,
  ],
  templateUrl: './update-rate-modal.component.html',
})
export class UpdateRateModalComponent implements OnInit {
  private readonly _fb = inject(FormBuilder);
  private readonly _currencyService = inject(CurrencyService);
  private readonly _toastr = inject(ToastrService);
  private readonly _dialogRef = inject(DialogRef);
  private readonly _loadingService = inject(LoadingService);

  private _currentRate = signal<CurrencyRate | null>(null);

  public currentRate = this._currentRate.asReadonly();
  public loading = this._loadingService.loading;

  rateForm!: FormGroup<{ newRate: FormControl<number | null> }>;

  get newRateValue(): number {
    return this.rateForm.controls.newRate.value || 0;
  }

  ngOnInit() {
    this._currentRate.set(this._currencyService.currentRate());

    this.rateForm = this._fb.group<{ newRate: FormControl<number | null> }>({
      newRate: this._fb.control(null, [
        Validators.required,
        Validators.min(0.01),
        Validators.max(9999.99),
      ]),
    });
  }

  async handleSubmit() {
    this.rateForm.markAllAsTouched();

    if (this.rateForm.valid) {
      const newRate = this.rateForm.controls.newRate.value as number;
      
      try {
        await this._loadingService.withLoading(async () => {
          await this._currencyService.updateRate(newRate);
          this.handleClose(true);
          this._toastr.success('Taxa atualizada com sucesso');
        });
      } catch (error) {
        this._toastr.error(
          'Erro ao atualizar a taxa. Tente novamente mais tarde.'
        );
      }
    } else {
      this._toastr.warning('Por favor, corrija os erros no formulário');
    }
  }

  handleClose(updated: boolean) {
    this._dialogRef.close(updated);
  }
}
