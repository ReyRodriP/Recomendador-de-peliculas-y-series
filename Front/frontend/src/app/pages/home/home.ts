import { HttpErrorResponse } from '@angular/common/http';
import { DecimalPipe } from '@angular/common';
import { Component, DestroyRef, inject, signal, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Hero } from '../../components/hero/hero';
import { Navbar } from '../../shared/navbar/navbar';
import { Filter } from '../../components/filter/filter';
import type {
  DiscoverFilters,
  DiscoverResponse,
  TitleSummary,
} from '../../../core/models/movie.model';
import { ApiService } from '../../../core/services/api.service';
import { RegionService } from '../../../core/services/region.service';

@Component({
  imports: [Hero, Navbar, Filter, DecimalPipe],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home {
  @ViewChild(Filter) private filterDialog!: Filter;

  private readonly api = inject(ApiService);
  private readonly regionService = inject(RegionService);
  private readonly destroyRef = inject(DestroyRef);
  private currentFilters: Pick<DiscoverFilters, 'type' | 'genres' | 'year'> | null = null;
  private failedRequest: { page: number; append: boolean } = { page: 1, append: false };

  protected filterIsOpen = false;
  protected readonly results = signal<TitleSummary[]>([]);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly searched = signal(false);
  protected readonly currentPage = signal(0);
  protected readonly totalPages = signal(0);
  protected readonly totalResults = signal(0);

  openFilterDialog(): void {
    this.filterDialog.open();
    this.filterIsOpen = true;
  }

  onApplyFilters(filters: Pick<DiscoverFilters, 'type' | 'genres' | 'year'>): void {
    this.currentFilters = filters;
    this.searched.set(true);
    this.results.set([]);
    this.currentPage.set(0);
    this.totalPages.set(0);
    this.fetchPage(1, false);
  }

  retrySearch(): void {
    if (this.currentFilters) {
      this.fetchPage(this.failedRequest.page, this.failedRequest.append);
    }
  }

  loadMore(): void {
    if (this.loading() || this.currentPage() >= this.totalPages()) return;
    this.fetchPage(this.currentPage() + 1, true);
  }

  onFilterDialogClosed(): void {
    this.filterIsOpen = false;
  }

  private fetchPage(page: number, append: boolean): void {
    if (!this.currentFilters || this.loading()) return;

    this.failedRequest = { page, append };
    this.loading.set(true);
    this.error.set(null);
    this.api
      .discover({
        ...this.currentFilters,
        page,
        region: this.regionService.region(),
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response: DiscoverResponse) => {
          this.results.update((current) =>
            append ? [...current, ...response.results] : response.results,
          );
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
