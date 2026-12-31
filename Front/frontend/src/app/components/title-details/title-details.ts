import { DecimalPipe } from '@angular/common';
import {
  AfterViewInit,
  Component,
  computed,
  ElementRef,
  input,
  output,
  ViewChild,
} from '@angular/core';
import type {
  ProviderAvailability,
  TitleDetailsResponse,
  TitleSummary,
  WatchProvider,
} from '../../../core/models/movie.model';

interface ProviderGroup {
  label: string;
  providers: WatchProvider[];
}

@Component({
  imports: [DecimalPipe],
  selector: 'app-title-details',
  styleUrl: './title-details.css',
  templateUrl: './title-details.html',
})
export class TitleDetailsDialog implements AfterViewInit {
  @ViewChild('dialog', { static: true })
  private dialog!: ElementRef<HTMLDialogElement>;

  readonly summary = input.required<TitleSummary>();
  readonly details = input<TitleDetailsResponse | null>(null);
  readonly loading = input(false);
  readonly error = input<string | null>(null);
  readonly retry = output<void>();
  readonly closed = output<void>();

  protected readonly titleDetails = computed(() => this.details()?.title ?? null);
  protected readonly providerAvailability = computed(
    () => this.details()?.providers ?? null,
  );
  protected readonly providerGroups = computed(() => {
    const availability = this.providerAvailability();
    if (!availability) return [];
    return getProviderGroups(availability);
  });

  ngAfterViewInit(): void {
    this.dialog.nativeElement.showModal();
  }

  close(): void {
    if (this.dialog.nativeElement.open) this.dialog.nativeElement.close();
  }

  onClosed(): void {
    this.closed.emit();
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === this.dialog.nativeElement) this.close();
  }

  protected formatRuntime(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    if (hours === 0) return `${remainingMinutes} min`;
    return remainingMinutes
      ? `${hours} h ${remainingMinutes} min`
      : `${hours} h`;
  }
}

function getProviderGroups(availability: ProviderAvailability): ProviderGroup[] {
  return [
    { label: 'Streaming', providers: availability.flatrate },
    { label: 'Alquiler', providers: availability.rent },
    { label: 'Compra', providers: availability.buy },
    { label: 'Gratis', providers: availability.free },
    { label: 'Con anuncios', providers: availability.ads },
  ].filter((group) => group.providers.length > 0);
}
