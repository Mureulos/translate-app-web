import { inject, Injectable, signal } from '@angular/core';
import { SaveTranslationDetail } from '@core/types/responses/save-translate-response.interface';
import { forkJoin, map, Observable, switchMap, tap } from 'rxjs';
import { TranslationService } from './translation.service';

/**
 * Single source of truth for the user's saved translations.
 * Every screen reads the same signal, so a save or delete shows up everywhere without a reload.
 */
@Injectable({
  providedIn: 'root',
})
export class FavoritesStateService {
  private readonly _translationService = inject(TranslationService);
  private readonly _favorites = signal<SaveTranslationDetail[]>([]);

  public readonly favorites = this._favorites.asReadonly();

  public load(): Observable<SaveTranslationDetail[]> {
    return this._translationService.getSavedTranslation().pipe(
      map((res) => (res?.response ?? []) as SaveTranslationDetail[]),
      tap((list) => this._favorites.set(list)),
    );
  }

  public add(
    text: string,
    translationText: string,
    sourceLanguageId: number,
    targetLanguageId: number,
  ): Observable<SaveTranslationDetail[]> {
    return this._translationService
      .saveTranslation(text, translationText, sourceLanguageId, targetLanguageId)
      .pipe(
        // Reload so ids and dates come from the server.
        switchMap(() => this.load()),
      );
  }

  public remove(id: number): Observable<void> {
    return this._translationService
      .deleteSavedTranslation(id)
      .pipe(tap(() => this._favorites.update((list) => list.filter((f) => f.id !== id))));
  }

  public clear(): Observable<void> {
    const ids = this._favorites().map((f) => f.id);
    return forkJoin(ids.map((id) => this.remove(id))).pipe(map(() => undefined));
  }

  public reset(): void {
    this._favorites.set([]);
  }
}
