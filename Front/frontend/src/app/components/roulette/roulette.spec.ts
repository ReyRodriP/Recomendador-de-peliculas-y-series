import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { Roulette } from './roulette';

describe('Roulette', () => {
  let fixture: ComponentFixture<Roulette>;
  const originalShowModal = Object.getOwnPropertyDescriptor(
    HTMLDialogElement.prototype,
    'showModal',
  );

  beforeEach(async () => {
    Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
      configurable: true,
      value(this: HTMLDialogElement) {
        this.open = true;
      },
    });

    await TestBed.configureTestingModule({
      imports: [Roulette],
    }).compileComponents();

    fixture = TestBed.createComponent(Roulette);
    fixture.componentRef.setInput('titles', [
      {
        id: 1,
        mediaType: 'movie',
        title: 'Primera película',
        year: 2024,
        overview: '',
        posterUrl: null,
        backdropUrl: null,
        rating: 8,
        genreIds: [],
      },
      {
        id: 2,
        mediaType: 'movie',
        title: 'Segunda película',
        year: 2023,
        overview: '',
        posterUrl: null,
        backdropUrl: null,
        rating: 7,
        genreIds: [],
      },
    ]);
    fixture.detectChanges();
    vi.useFakeTimers();
  });

  afterEach(() => {
    fixture.destroy();
    vi.useRealTimers();
    if (originalShowModal) {
      Object.defineProperty(HTMLDialogElement.prototype, 'showModal', originalShowModal);
    } else {
      Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal');
    }
  });

  it('does not repeat a title until every title has been drawn', async () => {
    const spinButton = fixture.nativeElement.querySelector(
      '.spin-button',
    ) as HTMLButtonElement;

    spinButton.click();
    await vi.advanceTimersByTimeAsync(1500);
    fixture.detectChanges();
    const firstTitle = fixture.nativeElement.querySelector(
      '.roulette-result h3',
    )?.textContent;

    spinButton.click();
    await vi.advanceTimersByTimeAsync(1500);
    fixture.detectChanges();
    const secondTitle = fixture.nativeElement.querySelector(
      '.roulette-result h3',
    )?.textContent;

    expect(firstTitle).toBeTruthy();
    expect(secondTitle).toBeTruthy();
    expect(secondTitle).not.toBe(firstTitle);
  });
});
