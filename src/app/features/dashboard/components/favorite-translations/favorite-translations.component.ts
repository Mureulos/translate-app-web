import { DatePipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '@core/auth/services/auth.service';
import { FavoritesStateService } from '@core/services/favorites-state.service';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-favorite-translations',
  standalone: true,
  imports: [MatIconModule, DatePipe],
  templateUrl: './favorite-translations.component.html',
  styleUrl: './favorite-translations.component.scss',
})
export class FavoriteTranslationsComponent implements OnInit {
  private _authService = inject(AuthService);
  private _favoritesState = inject(FavoritesStateService);
  private _messageService = inject(MessageService);

  public translationsSaved = this._favoritesState.favorites;

  ngOnInit() {
    if (this._authService.isAuthenticated()) {
      this.loadFavoriteTranslations();
    }
  }

  private loadFavoriteTranslations(): void {
    this._favoritesState.load().subscribe({
      error: () => {
        this._messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load saved translations',
        });
      },
    });
  }

  public removeFromFavorites(translationId: number): void {
    this._favoritesState.remove(translationId).subscribe({
      next: () => {
        this._messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Translation removed from favorites',
        });
      },
      error: () => {
        this._messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to remove translation from favorites',
        });
      },
    });
  }

  public clearAllFavorites(): void {
    if (this.translationsSaved().length === 0) return;

    this._favoritesState.clear().subscribe({
      next: () => {
        this._messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'All translations were removed',
        });
      },
      error: () => {
        this._messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to remove some translations',
        });
        this.loadFavoriteTranslations();
      },
    });
  }
}
