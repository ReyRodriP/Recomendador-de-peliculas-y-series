import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID, signal } from '@angular/core';

const REGION_STORAGE_KEY = 'region';
const DEFAULT_REGION = 'DO';

@Injectable({ providedIn: 'root' })
export class RegionService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  readonly region = signal(this.loadRegion());

  setRegion(region: string): void {
    this.region.set(region);
    if (this.isBrowser) {
      localStorage.setItem(REGION_STORAGE_KEY, region);
    }
  }

  private loadRegion(): string {
    if (!this.isBrowser) return DEFAULT_REGION;

    const savedRegion = localStorage.getItem(REGION_STORAGE_KEY);
    return savedRegion && /^[A-Za-z]{2}$/.test(savedRegion)
      ? savedRegion.toUpperCase()
      : DEFAULT_REGION;
  }
}
