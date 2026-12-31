import { DecimalPipe } from '@angular/common';
import { Component, computed, input, output, signal } from '@angular/core';
import type {
  DiscoverSort,
  MediaType,
  TitleSummary,
} from '../../../core/models/movie.model';

const DISCOVER_SORTS: DiscoverSort[] = [
  'popularity.desc',
  'popularity.asc',
  'vote_average.desc',
  'vote_average.asc',
  'release_date.desc',
  'first_air_date.desc',
];

@Component({
  imports: [DecimalPipe],
  selector: 'app-search-results',
  styleUrl: './search-results.css',
  templateUrl: './search-results.html',
})
export class SearchResults {
  readonly results = input.required<TitleSummary[]>();
  readonly loading = input.required<boolean>();
  readonly error = input<string | null>(null);
  readonly page = input.required<number>();
  readonly totalPages = input.required<number>();
  readonly totalResults = input.required<number>();
  readonly mediaType = input.required<MediaType>();
  readonly sort = input.required<DiscoverSort>();
  readonly filterLabels = input.required<string[]>();

  readonly openFilters = output<void>();
  readonly retry = output<void>();
  readonly pageChange = output<number>();
  readonly sortChange = output<DiscoverSort>();
  readonly newSearch = output<void>();
  readonly rouletteRequested = output<void>();
  readonly titleSelected = output<TitleSummary>();

  protected readonly searchTerm = signal('');
  protected readonly visibleResults = computed(() => {
    const term = this.searchTerm().trim().toLocaleLowerCase();
    if (!term) return this.results();
    return this.results().filter(
      (item) =>
        item.title.toLocaleLowerCase().includes(term) ||
        item.overview.toLocaleLowerCase().includes(term),
    );
  });

  protected setSearchTerm(event: Event): void {
    if (event.target instanceof HTMLInputElement) {
      this.searchTerm.set(event.target.value);
    }
  }

  protected clearSearch(): void {
    this.searchTerm.set('');
  }

  protected onSortChange(event: Event): void {
    if (!(event.target instanceof HTMLSelectElement)) return;
    const selectedSort = event.target.value;
    if (isDiscoverSort(selectedSort)) this.sortChange.emit(selectedSort);
  }
}

function isDiscoverSort(value: string): value is DiscoverSort {
  return DISCOVER_SORTS.some((sort) => sort === value);
}
