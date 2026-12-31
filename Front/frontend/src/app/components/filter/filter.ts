import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, ElementRef, inject, output, signal, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ApiService } from '../../../core/services/api.service';
import type { DiscoverFilters, Genre, MediaType } from '../../../core/models/movie.model';

export type FilterSelection = Pick<DiscoverFilters, 'type' | 'genres' | 'year'> & {
  genreNames: string[];
};

@Component({
  selector: 'app-filter',
  styleUrl: './filter.css',
  templateUrl: './filter.html',
})
export class Filter {
  readonly closed = output<void>();
  readonly applied = output<FilterSelection>();

  @ViewChild('dialog', { static: true })
  private dialog!: ElementRef<HTMLDialogElement>;

  private readonly api = inject(ApiService);
  private readonly destroyRef = inject(DestroyRef);

  protected activeFilter: 'genres' | 'type' | 'platform' | 'year' | 'rating' = 'genres';
  protected readonly genres = signal<Genre[]>([]);
  protected readonly genresLoading = signal(false);
  protected readonly genresError = signal<string | null>(null);
  protected validationMessage: string | null = null;
  protected selectedGenres: number[] = [];
  protected selectedType: MediaType = 'movie';
  protected selectedYear: number | null = null;
  protected readonly maxYear = new Date().getFullYear() + 2;
  protected readonly genreSkeletons = Array.from({ length: 8 }, (_, index) => index);

  constructor() {
    this.loadGenres();
  }

  protected setActiveFilter(filter: 'genres' | 'type' | 'platform' | 'year' | 'rating'): void {
    this.activeFilter = filter;
  }

  protected isGenreSelected(id: number): boolean {
    return this.selectedGenres.includes(id);
  }

  protected toggleGenre(id: number): void {
    if (this.isGenreSelected(id)) {
      this.selectedGenres = this.selectedGenres.filter((genreId) => genreId !== id);
      return;
    }

    this.selectedGenres = [...this.selectedGenres, id];
  }

  protected clearGenres(): void {
    this.selectedGenres = [];
  }

  protected setType(type: MediaType): void {
    if (this.selectedType === type) return;
    this.selectedType = type;
    this.clearGenres();
    this.validationMessage = null;
    this.loadGenres();
  }

  protected setYear(event: Event): void {
    if (!(event.target instanceof HTMLInputElement)) return;
    this.selectedYear = event.target.value ? Number(event.target.value) : null;
  }

  protected resetFilters(): void {
    this.clearGenres();
    this.selectedYear = null;
    this.validationMessage = null;
    this.setType('movie');
  }

  resetSelection(): void {
    this.activeFilter = 'genres';
    this.resetFilters();
  }

  protected applyFilters(): void {
    if (!this.selectedGenres.length) {
      this.validationMessage = 'Selecciona al menos un género para buscar.';
      return;
    }

    if (
      this.selectedYear !== null &&
      (!Number.isInteger(this.selectedYear) ||
        this.selectedYear < 1900 ||
        this.selectedYear > this.maxYear)
    ) {
      this.validationMessage = `El año debe estar entre 1900 y ${this.maxYear}.`;
      return;
    }

    this.validationMessage = null;
    this.applied.emit({
      type: this.selectedType,
      genres: [...this.selectedGenres],
      genreNames: this.selectedGenres.map(
        (id) => this.genres().find((genre) => genre.id === id)?.name ?? String(id),
      ),
      ...(this.selectedYear === null ? {} : { year: this.selectedYear }),
    });
    this.closeModal();
  }

  protected reloadGenres(): void {
    this.loadGenres();
  }

  private loadGenres(): void {
    const type = this.selectedType;
    this.genresLoading.set(true);
    this.genresError.set(null);
    this.api
      .getGenres(type)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (genres) => {
          if (this.selectedType === type) this.genres.set(genres);
        },
        error: (error: unknown) => {
          if (this.selectedType === type) {
            this.genresError.set(
              error instanceof HttpErrorResponse
                ? (error.error?.error?.message ?? error.message)
                : 'No se pudieron cargar los géneros.',
            );
            this.genresLoading.set(false);
          }
        },
        complete: () => {
          if (this.selectedType === type) this.genresLoading.set(false);
        },
      });
  }

  open(): void {
    const dialog = this.dialog.nativeElement;

    if (!dialog.open) {
      dialog.showModal();
    }
  }

  closeModal():void {
    this.dialog.nativeElement.close();
  }

  onClosed(): void {
    this.closed.emit();
  }

  onCancel(event: Event): void {
    event.preventDefault();
    this.closeModal();
  }

  onBackdropClick(event: MouseEvent): void {
    const dialog = this.dialog.nativeElement;

    if (event.target !== dialog) return;

    const rect = dialog.getBoundingClientRect();

    const clickedOutside = 
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom;

      if (clickedOutside) this.closeModal();
  }
}
