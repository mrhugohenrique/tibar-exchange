import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { signal } from '@angular/core';

import { LoadingComponent } from './loading.component';
import { LoadingService } from '@services/loading.service';

describe('LoadingComponent', () => {
  let component: LoadingComponent;
  let fixture: ComponentFixture<LoadingComponent>;
  let mockLoadingService: jasmine.SpyObj<LoadingService>;
  let loadingSignal = signal(false);

  beforeEach(async () => {
    const loadingServiceSpy = jasmine.createSpyObj('LoadingService', [], {
      loading: loadingSignal,
    });

    await TestBed.configureTestingModule({
      imports: [LoadingComponent, NoopAnimationsModule],
      providers: [{ provide: LoadingService, useValue: loadingServiceSpy }],
    }).compileComponents();

    fixture = TestBed.createComponent(LoadingComponent);
    component = fixture.componentInstance;
    mockLoadingService = TestBed.inject(
      LoadingService
    ) as jasmine.SpyObj<LoadingService>;

    fixture.detectChanges();
  });

  it('should: create', () => {
    expect(component).toBeTruthy();
  });

  it('should: show loading when loading is true', () => {
    loadingSignal.set(true);
    fixture.detectChanges();

    const loadingElement = fixture.nativeElement.querySelector('.fixed');
    expect(loadingElement).toBeTruthy();
  });

  it('should: hide loading when loading is false', () => {
    loadingSignal.set(false);
    fixture.detectChanges();

    const loadingElement = fixture.nativeElement.querySelector('.fixed');
    expect(loadingElement).toBeFalsy();
  });

  it('should: display loading message', () => {
    loadingSignal.set(true);
    fixture.detectChanges();

    const messageElement = fixture.nativeElement.querySelector('h3');
    expect(messageElement.textContent).toContain('Processando...');
  });

  it('should: display loading description', () => {
    loadingSignal.set(true);
    fixture.detectChanges();

    const descriptionElement = fixture.nativeElement.querySelector('p');
    expect(descriptionElement.textContent).toContain(
      'Aguarde enquanto processamos sua solicitação'
    );
  });
});
