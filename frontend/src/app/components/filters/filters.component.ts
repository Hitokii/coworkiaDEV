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
  filters: any[] = [];


  onEnterKey(): void {
  this.fallback.emit(this.filters);
  }


  @Output() fallback = new EventEmitter<any>();
}
