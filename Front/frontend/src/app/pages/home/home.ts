import { Component, ViewChild } from '@angular/core';
import { Hero } from '../../components/hero/hero';
import { Navbar } from '../../shared/navbar/navbar';
import { Filter } from '../../components/filter/filter';

@Component({
  imports: [Hero, Navbar, Filter],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home {
  @ViewChild(Filter) private filterDialog!: Filter;

  protected filterIsOpen = false;

  openFilterDialog(): void {
    this.filterDialog.open();
    this.filterIsOpen = true;
  }

  onFilterDialogClosed(): void {
    this.filterIsOpen = false;
  }
}
