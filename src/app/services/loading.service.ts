import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class LoadingService {
  private _loading = signal<boolean>(false);

  public loading = this._loading.asReadonly();

  setLoading(isLoading: boolean): void {
    this._loading.set(isLoading);
  }

  async withLoading<T>(fn: () => Promise<T>): Promise<T> {
    this._loading.set(true);
    try {
      return await fn();
    } finally {
      this._loading.set(false);
    }
  }
}
