import { Component, output } from '@angular/core';

@Component({
  selector: 'app-search-bar',
  imports: [],
  templateUrl: './search-bar.html',
  styleUrl: './search-bar.css',
})
export class SearchBar {
  searchQuery = '';
  search = output<string>();

  updateQuery(event: Event): void {
    this.searchQuery = (event.target as HTMLInputElement).value;
    this.search.emit(this.searchQuery);
  }

  submitSearch(event: SubmitEvent): void {
    event.preventDefault();
    this.search.emit(this.searchQuery.trim());
  }
}
