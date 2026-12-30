import { Component, output } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-hero',
  styleUrl: './hero.css',
  templateUrl: './hero.html',
})
export class Hero {
  readonly openFilters = output<void>();

  openModal(): void {

  }

  closeModal():void {

  }
}
