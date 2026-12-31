import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { ApiService } from '../../../core/services/api.service';
import { Filter } from './filter';

describe('Filter', () => {
  let component: Filter;
  let fixture: ComponentFixture<Filter>;
  const getGenres = vi.fn();

  beforeEach(async () => {
    getGenres.mockReturnValue(of([{ id: 28, name: 'Acción' }]));
    await TestBed.configureTestingModule({
      imports: [Filter],
      providers: [{ provide: ApiService, useValue: { getGenres } }],
    }).compileComponents();

    fixture = TestBed.createComponent(Filter);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('renders genres as soon as the API response arrives', () => {
    const genres = fixture.nativeElement.querySelector('.genre-grid') as HTMLElement;
    expect(genres.textContent).toContain('Acción');
  });
});
