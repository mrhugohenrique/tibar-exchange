import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  PaginatedTableConfig,
  TableColumn,
} from '@interfaces/paginated-table.interface';

@Component({
  selector: 'app-paginated-table',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './paginated-table.component.html',
})
export class PaginatedTableComponent implements OnInit, OnChanges {
  @Input() config!: PaginatedTableConfig;
  @Output() pageChange = new EventEmitter<number>();
  @Output() rowClick = new EventEmitter<any>();

  defaultConfig: Partial<PaginatedTableConfig> = {};
  mergedConfig!: PaginatedTableConfig;

  ngOnInit() {
    this._mergeConfig();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['config']) {
      this._mergeConfig();
    }
  }

  private _mergeConfig() {
    this.mergedConfig = { ...this.defaultConfig, ...this.config };
  }

  getPageNumbers(): number[] {
    const pages: number[] = [];
    const maxPages = 5;
    const currentPage = this.mergedConfig.pagination.page;
    const totalPages = this.mergedConfig.pagination.totalPages;

    let startPage = Math.max(1, currentPage - Math.floor(maxPages / 2));
    let endPage = Math.min(totalPages, startPage + maxPages - 1);

    if (endPage - startPage < maxPages - 1) {
      startPage = Math.max(1, endPage - maxPages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    return pages;
  }

  getStartIndex(): number {
    return (
      (this.mergedConfig.pagination.page - 1) *
        this.mergedConfig.pagination.pageSize +
      1
    );
  }

  getEndIndex(): number {
    return Math.min(
      this.mergedConfig.pagination.page * this.mergedConfig.pagination.pageSize,
      this.mergedConfig.pagination.totalItems
    );
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.mergedConfig.pagination.totalPages) {
      this.pageChange.emit(page);
    }
  }

  onRowClickHandler(item: any) {
    this.rowClick.emit(item);
  }

  getCellValue(item: any, column: TableColumn): any {
    const value = this._getNestedValue(item, column.key);

    if (column.formatter) {
      return column.formatter(value, item);
    }

    return value;
  }

  private _getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }

  trackByIndex(index: number): number {
    return index;
  }
}
