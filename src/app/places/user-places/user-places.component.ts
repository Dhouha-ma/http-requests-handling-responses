import { Component, OnInit, signal } from '@angular/core';

import { take } from 'rxjs';

import { PlacesContainerComponent } from '../places-container/places-container.component';
import { PlacesComponent } from '../places.component';
import { Place } from '../place.model';
import { PlacesService } from '../places.service';

@Component({
  selector: 'app-user-places',
  standalone: true,
  templateUrl: './user-places.component.html',
  styleUrl: './user-places.component.css',
  imports: [PlacesContainerComponent, PlacesComponent],
})
export class UserPlacesComponent implements OnInit {
  places = this.placesService.loadedUserPlaces;
  isFetching = signal(false);
  error = signal('');

  constructor(private placesService: PlacesService) {}

  ngOnInit(): void {
    this.isFetching.set(true);

    this.getUserPlaces();
  }

  onRemovePlace(place: Place) {
    this.placesService.removeUserPlace(place).pipe(take(1)).subscribe();
  }

  private getUserPlaces() {
    this.placesService
      .loadUserPlaces()
      .pipe(take(1))
      .subscribe({
        error: (error) => {
          this.error.set(error.message);
        },
        complete: () => {
          this.isFetching.set(false);
        },
      });
  }
}
