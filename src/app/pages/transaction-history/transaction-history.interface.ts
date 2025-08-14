import { FormControl } from '@angular/forms';

export interface TransactionInterface {
  dateFrom: FormControl<string | null>;
  dateTo: FormControl<string | null>;
  minAmount: FormControl<number | null>;
  maxAmount: FormControl<number | null>;
}
