import { Component, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';

interface country {
  image: string;
  value: string;
  viewValue: string;
}

@Component({
  imports: [MatFormFieldModule, MatSelectModule, FormField],
  selector: 'app-navbar',
  styleUrl: './navbar.css',
  templateUrl: './navbar.html',
})
export class Navbar {
  protected selectedCountry = form(signal(''));

  protected countries: country[] = [
    { image: '/flags/do.svg', value: 'DO', viewValue: 'República Dominicana' },
    { image: '/flags/us.svg', value: 'US', viewValue: 'Estados Unidos' },
    { image: '/flags/mx.svg', value: 'MX', viewValue: 'México' },
    { image: '/flags/es.svg', value: 'ES', viewValue: 'España' },
    { image: '/flags/ru.svg', value: 'RU', viewValue: 'Rusia' },
  ];
}
