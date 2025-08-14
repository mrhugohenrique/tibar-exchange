import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/conversao',
    pathMatch: 'full',
  },
  {
    path: 'conversao',
    loadComponent: () =>
      import(
        '@pages/currency-converter/currency-converter.component'
      ).then((m) => m.CurrencyConverterComponent),
  },
  {
    path: 'relatorios',
    loadComponent: () =>
      import(
        '@pages/transaction-history/transaction-history.component'
      ).then((m) => m.TransactionHistoryComponent),
  },
  {
    path: '**',
    redirectTo: '/conversao',
  },
];
