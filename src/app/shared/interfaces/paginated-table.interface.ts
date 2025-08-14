export interface TableColumn {
  key: string;
  label: string;
  type?: 'text' | 'number' | 'date' | 'currency';
  formatter?: (value: any, item: any) => string;
}

export interface PaginationOptions {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface PaginatedTableConfig {
  columns: TableColumn[];
  data: any[];
  pagination: PaginationOptions;
}
