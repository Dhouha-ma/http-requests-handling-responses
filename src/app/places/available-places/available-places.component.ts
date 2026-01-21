import { Component, OnInit, signal } from '@angular/core';

import { take } from 'rxjs';

import { Place } from '../place.model';
import { PlacesComponent } from '../places.component';
import { PlacesContainerComponent } from '../places-container/places-container.component';
import { PlacesService } from '../places.service';

@Component({
  selector: 'app-available-places',
  standalone: true,
  templateUrl: './available-places.component.html',
  styleUrl: './available-places.component.css',
  imports: [PlacesComponent, PlacesContainerComponent],
})
export class AvailablePlacesComponent implements OnInit {
  places = signal<Place[] | undefined>(undefined);
  isFetching = signal(false);
  error = signal('');

  constructor(private placesService: PlacesService) {}

  ngOnInit(): void {
    this.isFetching.set(true);

    this.loadPlaces();
  }

  onSelectPlace(selectedPlace: Place) {
    this.placesService
      .addPlaceToUserPlaces(selectedPlace)
      .pipe(take(1))
      .subscribe({
        next: (resData) => console.log(resData),
      });
  }

  private loadPlaces() {
    this.placesService
      .loadAvailablePlaces()
      .pipe(take(1))
      .subscribe({
        next: (places) => {
          this.places.set(places);
        },
        error: (error) => {
          this.error.set(error.message);
        },
        complete: () => {
          this.isFetching.set(false);
        },
      });
  }
}
