import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaginatedTableComponent } from './paginated-table.component';
import {
  PaginatedTableConfig,
  TableColumn,
} from '@interfaces/paginated-table.interface';
import { CommonModule } from '@angular/common';

describe('PaginatedTableComponent', () => {
  let component: PaginatedTableComponent;
  let fixture: ComponentFixture<PaginatedTableComponent>;

  const mockData = [
    { id: 1, name: 'Item 1', value: 10, category: { name: 'A' } },
    { id: 2, name: 'Item 2', value: 20, category: { name: 'B' } },
    { id: 3, name: 'Item 3', value: 30, category: { name: 'A' } },
    { id: 4, name: 'Item 4', value: 40, category: { name: 'C' } },
    { id: 5, name: 'Item 5', value: 50, category: { name: 'B' } },
    { id: 6, name: 'Item 6', value: 60, category: { name: 'C' } },
    { id: 7, name: 'Item 7', value: 70, category: { name: 'A' } },
    { id: 8, name: 'Item 8', value: 80, category: { name: 'B' } },
    { id: 9, name: 'Item 9', value: 90, category: { name: 'C' } },
    { id: 10, name: 'Item 10', value: 100, category: { name: 'A' } },
    { id: 11, name: 'Item 11', value: 110, category: { name: 'B' } },
    { id: 12, name: 'Item 12', value: 120, category: { name: 'C' } },
  ];

  const mockConfig: PaginatedTableConfig = {
    data: mockData.slice(0, 5),
    columns: [
      { label: 'ID', key: 'id' },
      { label: 'Nome', key: 'name' },
      { label: 'Valor', key: 'value', formatter: (value) => `$${value}` },
      { label: 'Categoria', key: 'category.name' },
    ],
    pagination: {
      page: 1,
      pageSize: 5,
      totalItems: mockData.length,
      totalPages: Math.ceil(mockData.length / 5),
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginatedTableComponent, CommonModule],
    }).compileComponents();

    fixture = TestBed.createComponent(PaginatedTableComponent);
    component = fixture.componentInstance;
  });

  it('should: create the component', () => {
    component.config = mockConfig;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should: merge default config with input config on initialization', () => {
    component.config = mockConfig;
    fixture.detectChanges();
    expect(component.mergedConfig).toEqual(mockConfig);
  });

  it('should: update merged config when config input changes', () => {
    const initialConfig: PaginatedTableConfig = {
      ...mockConfig,
      pagination: { ...mockConfig.pagination, page: 1 },
    };
    component.config = initialConfig;
    fixture.detectChanges();

    const newConfig: PaginatedTableConfig = {
      ...mockConfig,
      pagination: { ...mockConfig.pagination, page: 1 },
    };

    component.config = newConfig;
    fixture.detectChanges();

    expect(component.mergedConfig).toEqual(newConfig);
  });

  describe('Pagination Logic', () => {
    it('should: return a range of pages centered on the current page', () => {
      component.config = {
        ...mockConfig,
        pagination: { page: 5, pageSize: 1, totalItems: 12, totalPages: 12 },
      };
      fixture.detectChanges();
      const pages = component.getPageNumbers();
      expect(pages).toEqual([3, 4, 5, 6, 7]);
    });

    it('should: return pages from 1 when current page is near the start', () => {
      component.config = {
        ...mockConfig,
        pagination: { page: 2, pageSize: 1, totalItems: 12, totalPages: 12 },
      };
      fixture.detectChanges();
      const pages = component.getPageNumbers();
      expect(pages).toEqual([1, 2, 3, 4, 5]);
    });

    it('should: return pages ending at total pages when current page is near the end', () => {
      component.config = {
        ...mockConfig,
        pagination: { page: 11, pageSize: 1, totalItems: 12, totalPages: 12 },
      };
      fixture.detectChanges();
      const pages = component.getPageNumbers();
      expect(pages).toEqual([8, 9, 10, 11, 12]);
    });

    it('should: return all pages if total pages are less than max pages', () => {
      component.config = {
        ...mockConfig,
        pagination: { page: 1, pageSize: 10, totalItems: 12, totalPages: 2 },
      };
      fixture.detectChanges();
      const pages = component.getPageNumbers();
      expect(pages).toEqual([1, 2]);
    });
  });

  describe('Index Calculation', () => {
    it('should: correctly calculate the start index', () => {
      component.config = {
        ...mockConfig,
        pagination: { ...mockConfig.pagination, page: 2 },
      };
      fixture.detectChanges();
      expect(component.getStartIndex()).toBe(6);
    });

    it('should: correctly calculate the end index', () => {
      component.config = {
        ...mockConfig,
        pagination: { ...mockConfig.pagination, page: 1 },
      };
      fixture.detectChanges();
      expect(component.getEndIndex()).toBe(5);
    });

    it('should: handle end index correctly on the last page', () => {
      component.config = {
        ...mockConfig,
        pagination: {
          ...mockConfig.pagination,
          page: 3,
          totalPages: 3,
          totalItems: 12,
        },
      };
      component.config.data = mockData.slice(10, 12);
      fixture.detectChanges();
      expect(component.getEndIndex()).toBe(12);
    });
  });

  describe('Event Emitters', () => {
    it('should: emit pageChange event for a valid page number', () => {
      spyOn(component.pageChange, 'emit');
      component.config = mockConfig;
      fixture.detectChanges();
      component.goToPage(2);
      expect(component.pageChange.emit).toHaveBeenCalledWith(2);
    });

    it('should: not emit pageChange event for an invalid page number (negative)', () => {
      spyOn(component.pageChange, 'emit');
      component.config = mockConfig;
      fixture.detectChanges();
      component.goToPage(-1);
      expect(component.pageChange.emit).not.toHaveBeenCalled();
    });

    it('should: not emit pageChange event for an invalid page number (too high)', () => {
      spyOn(component.pageChange, 'emit');
      component.config = mockConfig;
      fixture.detectChanges();
      component.goToPage(4);
      expect(component.pageChange.emit).not.toHaveBeenCalled();
    });

    it('should: emit rowClick event with the correct item', () => {
      spyOn(component.rowClick, 'emit');
      component.config = mockConfig;
      fixture.detectChanges();
      const item = { id: 1, name: 'Item 1' };
      component.onRowClickHandler(item);
      expect(component.rowClick.emit).toHaveBeenCalledWith(item);
    });
  });

  describe('Data Display Logic', () => {
    beforeEach(() => {
      component.config = mockConfig;
      fixture.detectChanges();
    });

    it('should: get a simple property value', () => {
      const item = { id: 1, name: 'Item 1' };
      const column: TableColumn = { label: 'ID', key: 'id' };
      expect(component.getCellValue(item, column)).toBe(1);
    });

    it('should: get a nested property value', () => {
      const item = { id: 1, name: 'Item 1', category: { name: 'A' } };
      const column: TableColumn = { label: 'Categoria', key: 'category.name' };
      expect(component.getCellValue(item, column)).toBe('A');
    });

    it('should: use the formatter function if provided', () => {
      const item = { id: 1, name: 'Item 1', value: 10 };
      const column: TableColumn = {
        label: 'Valor',
        key: 'value',
        formatter: (value) => `$${value}`,
      };
      expect(component.getCellValue(item, column)).toBe('$10');
    });

    it('should: return undefined for a non-existent key', () => {
      const item = { id: 1, name: 'Item 1' };
      const column: TableColumn = { label: 'Cor', key: 'color' };
      expect(component.getCellValue(item, column)).toBeUndefined();
    });
  });
});
