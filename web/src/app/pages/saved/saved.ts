import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FavoritesService } from '../../core/favorites.service';
import { DogCardComponent } from '../../shared/dog-card';

@Component({
  selector: 'app-saved',
  imports: [RouterLink, DogCardComponent],
  templateUrl: './saved.html',
  styleUrl: './saved.css',
})
export class SavedComponent {
  readonly favorites = inject(FavoritesService);

  clearAll(): void {
    if (confirm('Remove all saved dogs? This cannot be undone.')) {
      this.favorites.clear();
    }
  }
}
