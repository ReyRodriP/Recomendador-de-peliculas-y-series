import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, signal, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Hero } from '../../components/hero/hero';
import { Navbar } from '../../shared/navbar/navbar';
import { Filter, type FilterSelection } from '../../components/filter/filter';
import { SearchResults } from '../../components/search-results/search-results';
import { TitleDetailsDialog } from '../../components/title-details/title-details';
import { Roulette } from '../../components/roulette/roulette';
import type {
  DiscoverFilters,
  DiscoverSort,
  DiscoverResponse,
  MediaType,
  TitleDetailsResponse,
  TitleSummary,
} from '../../../core/models/movie.model';
import { ApiService } from '../../../core/services/api.service';
import { RegionService } from '../../../core/services/region.service';

@Component({
  imports: [Hero, Navbar, Filter, SearchResults, TitleDetailsDialog, Roulette],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home {
  @ViewChild(Filter) private filterDialog!: Filter;

  private readonly api = inject(ApiService);
  private readonly regionService = inject(RegionService);
  private readonly destroyRef = inject(DestroyRef);
  private currentFilters: Pick<DiscoverFilters, 'type' | 'genres' | 'year' | 'sort'> | null = null;
  private failedPage = 1;

  protected readonly results = signal<TitleSummary[]>([]);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly searched = signal(false);
  protected readonly currentPage = signal(0);
  protected readonly totalPages = signal(0);
  protected readonly totalResults = signal(0);
  protected readonly mediaType = signal<MediaType>('movie');
  protected readonly filterLabels = signal<string[]>([]);
  protected readonly sort = signal<DiscoverSort>('popularity.desc');
  protected readonly selectedTitle = signal<TitleSummary | null>(null);
  protected readonly titleDetails = signal<TitleDetailsResponse | null>(null);
  protected readonly detailsLoading = signal(false);
  protected readonly detailsError = signal<string | null>(null);
  protected readonly rouletteOpen = signal(false);
  private detailRequestVersion = 0;

  openFilterDialog(): void {
    this.filterDialog.open();
  }

  onApplyFilters(filters: FilterSelection): void {
    this.mediaType.set(filters.type);
    this.currentFilters = {
      type: filters.type,
      genres: filters.genres,
      year: filters.year,
      sort: this.sort(),
    };
    this.filterLabels.set([
      filters.type === 'movie' ? 'Películas' : 'Series',
      ...filters.genreNames,
      ...(filters.year === undefined ? [] : [String(filters.year)]),
    ]);
    this.searched.set(true);
    this.currentPage.set(0);
    this.totalPages.set(0);
    this.totalResults.set(0);
    this.fetchPage(1);
  }

  retrySearch(): void {
    if (this.currentFilters) {
      this.fetchPage(this.failedPage);
    }
  }

  changePage(page: number): void {
    if (this.loading() || page < 1 || page > this.totalPages()) return;
    this.fetchPage(page);
  }

  onSortChange(sort: DiscoverSort): void {
    if (!this.currentFilters || this.sort() === sort) return;
    this.sort.set(sort);
    this.currentFilters = { ...this.currentFilters, sort };
    this.currentPage.set(0);
    this.totalPages.set(0);
    this.fetchPage(1);
  }

  startNewSearch(): void {
    this.rouletteOpen.set(false);
    this.closeTitleDetails();
    this.filterDialog.resetSelection();
    this.currentFilters = null;
    this.searched.set(false);
    this.results.set([]);
    this.error.set(null);
    this.currentPage.set(0);
    this.totalPages.set(0);
    this.totalResults.set(0);
    this.mediaType.set('movie');
    this.filterLabels.set([]);
    this.sort.set('popularity.desc');
  }

  openRoulette(): void {
    if (this.results().length) this.rouletteOpen.set(true);
  }

  closeRoulette(): void {
    this.rouletteOpen.set(false);
  }

  onRouletteTitleSelected(title: TitleSummary): void {
    this.closeRoulette();
    this.loadTitleDetails(title);
  }

  loadTitleDetails(title: TitleSummary): void {
    this.selectedTitle.set(title);
    this.titleDetails.set(null);
    this.detailsError.set(null);
    this.detailsLoading.set(true);
    const requestVersion = ++this.detailRequestVersion;

    this.api
      .getTitleDetails(title.mediaType, title.id, this.regionService.region())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (details) => {
          if (requestVersion === this.detailRequestVersion) {
            this.titleDetails.set(details);
          }
        },
        error: (requestError: unknown) => {
          if (requestVersion !== this.detailRequestVersion) return;
          this.detailsError.set(
            requestError instanceof HttpErrorResponse
              ? (requestError.error?.error?.message ?? 'No se pudieron cargar los detalles.')
              : 'No se pudieron cargar los detalles.',
          );
          this.detailsLoading.set(false);
        },
        complete: () => {
          if (requestVersion === this.detailRequestVersion) {
            this.detailsLoading.set(false);
          }
        },
      });
  }

  retryTitleDetails(): void {
    const title = this.selectedTitle();
    if (title) this.loadTitleDetails(title);
  }

  closeTitleDetails(): void {
    this.detailRequestVersion++;
    this.selectedTitle.set(null);
    this.titleDetails.set(null);
    this.detailsError.set(null);
    this.detailsLoading.set(false);
  }

  private fetchPage(page: number): void {
    if (!this.currentFilters || this.loading()) return;

    this.failedPage = page;
    this.loading.set(true);
    this.error.set(null);
    this.results.set([]);
    this.currentPage.set(page);
    this.api
      .discover({
        ...this.currentFilters,
        page,
        region: this.regionService.region(),
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response: DiscoverResponse) => {
          this.results.set(response.results);
          this.currentPage.set(response.page);
          this.totalPages.set(response.totalPages);
          this.totalResults.set(response.totalResults);
        },
        error: (requestError: unknown) => {
          this.error.set(
            requestError instanceof HttpErrorResponse
              ? (requestError.error?.error?.message ?? 'No se pudieron cargar los resultados.')
              : 'No se pudieron cargar los resultados.',
          );
          this.loading.set(false);
        },
        complete: () => this.loading.set(false),
      });
  }
}
