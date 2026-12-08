import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoadingService } from '@services/loading.service';

@Component({
  selector: 'app-loading',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      *ngIf="loading()"
      class="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 px-4"
    >
      <div
        class="bg-parchment-card border border-black/[0.08] rounded-xl p-6 flex flex-col items-center gap-3 shadow-[0_8px_24px_rgba(0,0,0,0.08)]"
      >
        <div
          class="animate-spin rounded-full h-7 w-7 border-2 border-royal-500 border-t-transparent"
        ></div>
        <div class="text-center">
          <h3 class="text-sm font-medium text-parchment-text">Processando</h3>
          <p class="text-xs text-parchment-secondary mt-0.5">
            Aguarde enquanto a solicitação é concluída
          </p>
        </div>
      </div>
    </div>
  `,
})
export class LoadingComponent {
  private readonly _loadingService = inject(LoadingService);

  loading = this._loadingService.loading;
}
