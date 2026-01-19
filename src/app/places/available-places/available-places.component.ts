import { Component, DestroyRef, OnInit, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { Place } from '../place.model';
import { PlacesComponent } from '../places.component';
import { PlacesContainerComponent } from '../places-container/places-container.component';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, map, throwError } from 'rxjs';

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

  constructor(
    private httpClient: HttpClient,
    private destroyRef: DestroyRef,
  ) {}

  ngOnInit(): void {
    this.isFetching.set(true);
    this.httpClient
      .get<{ places: Place[] }>('http://localhost:3000/places')
      .pipe(
        map((response) => response.places),
        // catchError((error) =>
        //   throwError(() => new Error('Something went wrong fetching places')),
        // ),
        takeUntilDestroyed(this.destroyRef),
      )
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
