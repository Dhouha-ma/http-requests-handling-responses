import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { catchError, map, tap, throwError } from 'rxjs';

import { Place } from './place.model';
import { ErrorService } from '../shared/error.service';

@Injectable({
  providedIn: 'root',
})
export class PlacesService {
  private userPlaces = signal<Place[]>([]);
  loadedUserPlaces = this.userPlaces.asReadonly();
  placesUrl = 'http://localhost:3000/places';
  userPlacesUrl = 'http://localhost:3000/user-places';

  constructor(
    private httpClient: HttpClient,
    private errorService: ErrorService,
  ) {}

  loadAvailablePlaces() {
    const errorMessage = 'Something went wrong fetching places';

    return this.fetchPlaces(this.placesUrl, errorMessage);
  }

  loadUserPlaces() {
    const errorMessage = 'Something went wrong fetching favorite places';

    return this.fetchPlaces(this.userPlacesUrl, errorMessage).pipe(
      tap({
        next: (userPlaces) => this.userPlaces.set(userPlaces),
      }),
    );
  }

  addPlaceToUserPlaces(place: Place) {
    const prevPlaces = this.userPlaces();

    if (!prevPlaces.some((p) => p.id === place.id)) {
      this.userPlaces.set([...prevPlaces, place]);
    }

    return this.httpClient
      .put(this.userPlacesUrl, {
        placeId: place.id,
      })
      .pipe(
        catchError((error) => {
          this.userPlaces.set(prevPlaces);
          this.errorService.showError('failed to store selected place');
          return throwError(
            () => new Error('failed to store the selected place'),
          );
        }),
      );
  }

  removeUserPlace(place: Place) {
    const prevPlaces = this.userPlaces();

    if (prevPlaces.some((p) => p.id === place.id)) {
      this.userPlaces.set(prevPlaces.filter((p) => p.id !== place.id));
    }

    return this.httpClient
      .delete('http://localhost:3000/user-places/' + place.id)
      .pipe(
        catchError((error) => {
          this.userPlaces.set(prevPlaces);
          this.errorService.showError('failed to remove selected place');
          return throwError(
            () => new Error('failed to remove the selected place'),
          );
        }),
      );
  }

  private fetchPlaces(url: string, errorMessage: string) {
    return this.httpClient.get<{ places: Place[] }>(url).pipe(
      map((response) => response.places),
      catchError((error) => {
        return throwError(() => new Error(errorMessage));
      }),
    );
  }
}
