import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FavoritesService, FavoriteDog } from '../../core/favorites.service';

@Component({
  selector: 'app-saved',
  imports: [RouterLink],
  templateUrl: './saved.html',
  styleUrl: './saved.css',
})
export class SavedComponent {
  readonly favorites = inject(FavoritesService);

  removeFavorite(id: string): void {
    this.favorites.remove(id);
  }

  clearAll(): void {
    if (confirm('Remove all saved dogs? This cannot be undone.')) {
      this.favorites.clear();
    }
  }

  getPhotoUrl(favorite: FavoriteDog): string {
    return favorite.photo || 'assets/PupLogoDraft.png';
  }
}
