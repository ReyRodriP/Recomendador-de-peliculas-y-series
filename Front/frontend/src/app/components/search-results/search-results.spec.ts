import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SearchResults } from './search-results';

describe('SearchResults', () => {
  let fixture: ComponentFixture<SearchResults>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SearchResults],
    }).compileComponents();

    fixture = TestBed.createComponent(SearchResults);
    fixture.componentRef.setInput('results', [
      {
        id: 1,
        mediaType: 'movie',
        title: 'Película de prueba',
        year: 2024,
        overview: 'Una historia de prueba.',
        posterUrl: null,
        backdropUrl: null,
        rating: 8.1,
        genreIds: [28],
      },
    ]);
    fixture.componentRef.setInput('loading', false);
    fixture.componentRef.setInput('error', null);
    fixture.componentRef.setInput('page', 1);
    fixture.componentRef.setInput('totalPages', 2);
    fixture.componentRef.setInput('totalResults', 25);
    fixture.componentRef.setInput('mediaType', 'movie');
    fixture.componentRef.setInput('sort', 'popularity.desc');
    fixture.componentRef.setInput('filterLabels', ['Películas', 'Acción']);
    fixture.detectChanges();
  });

  it('filters loaded titles and emits the next page request', () => {
    const component = fixture.componentInstance;
    const requestedPages: number[] = [];
    component.pageChange.subscribe((page) => requestedPages.push(page));

    const search = fixture.nativeElement.querySelector(
      '.results-search input',
    ) as HTMLInputElement;
    search.value = 'inexistente';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain(
      'No hay títulos cargados que coincidan con la búsqueda.',
    );

    const nextPage = fixture.nativeElement.querySelector(
      '.pagination-button:last-child',
    ) as HTMLButtonElement;
    nextPage.click();
    expect(requestedPages).toEqual([2]);
  });
});
