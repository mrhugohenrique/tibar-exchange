import { Pipe, PipeTransform } from '@angular/core';
import { Currency, CURRENCY_CONFIG } from '@models/currency.model';

@Pipe({
    name: 'formatCurrencyName',
    pure: false
})
export class FormatCurrencyNamePipe implements PipeTransform {
   transform(currency: Currency | null | undefined): string {
    if (!currency) {
      return 'Moeda não informada';
    }

    const config = CURRENCY_CONFIG[currency];
    return config ? config.name : currency.toString();
  }
}