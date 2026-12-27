import { Component, Input, Output, EventEmitter, computed, inject } from '@angular/core';
import { Dog } from '../core/dog';
import { FavoritesService } from '../core/favorites.service';

@Component({
  selector: 'app-heart-toggle',
  standalone: true,
  template: `
    <button
      class="heart-btn"
      [class.active]="isFavorite()"
      [class.compact]="compact"
      [attr.aria-label]="isFavorite() ? 'Remove ' + dog.name + ' from saved' : 'Save ' + dog.name"
      [title]="isFavorite() ? 'Remove from saved' : 'Save this dog'"
      (click)="onClick($event)"
      (keydown)="onKeydown($event)"
    >
      <svg class="heart-icon" viewBox="0 0 24 24" [attr.fill]="isFavorite() ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="2">
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
      </svg>
      @if (!compact) {
        <span class="label">{{ isFavorite() ? 'Saved' : 'Save' }}</span>
      }
    </button>
  `,
  styles: `
    .heart-btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 10px 18px;
      background: rgba(176, 38, 255, 0.12);
      border: 1px solid rgba(176, 38, 255, 0.35);
      border-radius: 24px;
      color: #e6dfff;
      cursor: pointer;
      font-family: inherit;
      font-size: 15px;
      font-weight: 600;
      transition: all 0.2s ease;
    }
    .heart-btn:hover {
      background: rgba(176, 38, 255, 0.22);
      border-color: rgba(176, 38, 255, 0.5);
      transform: scale(1.02);
    }
    .heart-btn:focus-visible {
      outline: 3px solid rgba(176, 38, 255, 0.55);
      outline-offset: 2px;
    }
    .heart-btn.active {
      background: rgba(255, 100, 150, 0.15);
      border-color: rgba(255, 100, 150, 0.4);
      color: #ff9ec4;
    }
    .heart-btn.active:hover {
      background: rgba(255, 100, 150, 0.25);
    }
    .heart-btn.compact {
      width: 40px;
      height: 40px;
      padding: 0;
      border-radius: 50%;
      justify-content: center;
      background: rgba(0, 0, 0, 0.72);
      border-color: rgba(255, 255, 255, 0.18);
      color: #f2f2f2;
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.35);
    }
    .heart-btn.compact:hover {
      background: rgba(176, 38, 255, 0.35);
      border-color: rgba(176, 38, 255, 0.55);
      transform: scale(1.06);
    }
    .heart-btn.compact.active {
      background: rgba(255, 100, 150, 0.28);
      border-color: rgba(255, 100, 150, 0.55);
      color: #ff9ec4;
    }
    .heart-icon {
      width: 20px;
      height: 20px;
      transition: transform 0.2s ease;
    }
    .heart-btn:hover .heart-icon {
      transform: scale(1.1);
    }
    .heart-btn.active .heart-icon {
      color: #ff6b9d;
      animation: heartPop 0.3s ease;
    }
    @keyframes heartPop {
      0% { transform: scale(1); }
      50% { transform: scale(1.3); }
      100% { transform: scale(1); }
    }
  `,
})
export class HeartToggleComponent {
  @Input({ required: true }) dog!: Dog;
  @Input() compact = false;
  @Output() toggled = new EventEmitter<boolean>();

  private readonly favorites = inject(FavoritesService);

  readonly isFavorite = computed(() => this.favorites.isFavorite(this.dog.id));

  onClick(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    const nowFavorite = this.favorites.toggle(this.dog);
    this.toggled.emit(nowFavorite);
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      event.stopPropagation();
      this.onClick(event);
    }
  }
}
