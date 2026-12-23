import { CommonModule } from '@angular/common';
import { Component, Output, EventEmitter } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-filters',
  imports: [CommonModule, FormsModule],
  templateUrl: './filters.component.html',
  styleUrls: ['./filters.component.css'],
  inputs: ['filters', 'fallback']
})
export class FiltersComponent {
  filters = [
    { label: 'Filtre 1', type: 'text', value: ''},
    { label: '14/12/2002', type: 'date', value: '' },
    { label: 'Filtre 3', type: 'number', value: '' }
  ];

  @Output() fallback = new EventEmitter<any>();
}
