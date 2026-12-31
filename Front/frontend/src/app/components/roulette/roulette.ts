import {
  AfterViewInit,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  output,
  signal,
  ViewChild,
} from '@angular/core';
import { DecimalPipe } from '@angular/common';
import type { TitleSummary } from '../../../core/models/movie.model';

@Component({
  imports: [DecimalPipe],
  selector: 'app-roulette',
  styleUrl: './roulette.css',
  templateUrl: './roulette.html',
})
export class Roulette implements AfterViewInit {
  @ViewChild('dialog', { static: true })
  private dialog!: ElementRef<HTMLDialogElement>;

  readonly titles = input.required<TitleSummary[]>();
  readonly closed = output<void>();
  readonly titleSelected = output<TitleSummary>();

  private readonly destroyRef = inject(DestroyRef);
  private spinTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly drawnIds = signal<number[]>([]);

  protected readonly spinning = signal(false);
  protected readonly selectedTitle = signal<TitleSummary | null>(null);
  protected readonly remainingCount = computed(
    () => this.titles().filter((title) => !this.drawnIds().includes(title.id)).length,
  );

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.spinTimer) clearTimeout(this.spinTimer);
    });
  }

  ngAfterViewInit(): void {
    this.dialog.nativeElement.showModal();
  }

  spin(): void {
    const titles = this.titles();
    if (this.spinning() || !titles.length) return;

    let candidates = titles.filter((title) => !this.drawnIds().includes(title.id));
    if (!candidates.length) {
      this.drawnIds.set([]);
      candidates = titles;
    }

    const selected = candidates[Math.floor(Math.random() * candidates.length)];
    if (!selected) return;

    this.drawnIds.update((drawn) => [...drawn, selected.id]);
    this.selectedTitle.set(null);
    this.spinning.set(true);
    this.spinTimer = setTimeout(() => {
      this.selectedTitle.set(selected);
      this.spinning.set(false);
      this.spinTimer = null;
    }, 1500);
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

}
