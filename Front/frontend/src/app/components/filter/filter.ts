import { Component, output, ViewChild, ElementRef } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-filter',
  styleUrl: './filter.css',
  templateUrl: './filter.html',
})
export class Filter {
  readonly closed = output<void>();

  @ViewChild('dialog', { static: true })
  private dialog!: ElementRef<HTMLDialogElement>;

  protected activeFilter: 'genres' | 'type' | 'platform' | 'year' | 'rating' = 'genres';
  protected selectedGenres: string[] = [];
  protected selectedGenreNames: string[] = [];
  protected selectedType = 'all';
  protected selectedPlatforms: string[] = [];
  protected selectedPlatformNames: string[] = [];
  protected selectedYear = 'all';
  protected selectedRating = 'all';

  protected setActiveFilter(filter: 'genres' | 'type' | 'platform' | 'year' | 'rating'): void {
    this.activeFilter = filter;
  }

  protected isGenreSelected(id: string): boolean {
    return this.selectedGenres.includes(id);
  }

  protected toggleGenre(id: string, name: string): void {
    if (this.isGenreSelected(id)) {
      this.selectedGenres = this.selectedGenres.filter((genreId) => genreId !== id);
      this.selectedGenreNames = this.selectedGenreNames.filter((genreName) => genreName !== name);
      return;
    }

    this.selectedGenres = [...this.selectedGenres, id];
    this.selectedGenreNames = [...this.selectedGenreNames, name];
  }

  protected clearGenres(): void {
    this.selectedGenres = [];
    this.selectedGenreNames = [];
  }

  protected isPlatformSelected(id: string): boolean {
    return this.selectedPlatforms.includes(id);
  }

  protected togglePlatform(id: string, name: string): void {
    if (this.isPlatformSelected(id)) {
      this.selectedPlatforms = this.selectedPlatforms.filter((platformId) => platformId !== id);
      this.selectedPlatformNames = this.selectedPlatformNames.filter((platformName) => platformName !== name);
      return;
    }

    this.selectedPlatforms = [...this.selectedPlatforms, id];
    this.selectedPlatformNames = [...this.selectedPlatformNames, name];
  }

  protected clearPlatforms(): void {
    this.selectedPlatforms = [];
    this.selectedPlatformNames = [];
  }

  protected resetFilters(): void {
    this.selectedGenres = [];
    this.selectedGenreNames = [];
    this.selectedType = 'all';
    this.selectedPlatforms = [];
    this.selectedPlatformNames = [];
    this.selectedYear = 'all';
    this.selectedRating = 'all';
  }

  protected applyFilters(): void {
    this.closeModal();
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
