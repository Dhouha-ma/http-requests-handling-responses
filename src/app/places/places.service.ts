import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { catchError, map, throwError } from 'rxjs';

import { Place } from './place.model';

@Injectable({
  providedIn: 'root',
})
export class PlacesService {
  private userPlaces = signal<Place[]>([]);
  loadedUserPlaces = this.userPlaces.asReadonly();
  placesUrl = 'http://localhost:3000/places';
  userPlacesUrl = 'http://localhost:3000/user-places';

  constructor(private httpClient: HttpClient) {}

  loadAvailablePlaces() {
    const errorMessage = 'Something went wrong fetching places';

    return this.fetchPlaces(this.placesUrl, errorMessage);
  }

  loadUserPlaces() {
    const errorMessage = 'Something went wrong fetching favorite places';

    return this.httpClient.get<{ places: Place[] }>(this.userPlacesUrl).pipe(
      map((response) => response.places),
      catchError((error) => throwError(() => new Error(errorMessage))),
    );
  }

  addPlaceToUserPlaces(placeId: string) {
    return this.httpClient.put(this.userPlacesUrl, {
      placeId: placeId,
    });
  }

  removeUserPlace(place: Place) {}

  private fetchPlaces(url: string, errorMessage: string) {
    return this.httpClient.get<{ places: Place[] }>(url).pipe(
      map((response) => response.places),
      catchError((error) => throwError(() => new Error(errorMessage))),
    );
  }
}
