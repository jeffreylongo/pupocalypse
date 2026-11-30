import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Dog } from '../../core/dog';
import { DogService } from '../../core/dog.service';

@Component({
  selector: 'app-dog-detail',
  imports: [RouterLink],
  templateUrl: './dog-detail.html',
  styleUrl: './dog-detail.css',
})
export class DogDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly dogs = inject(DogService);

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly dog = signal<Dog | null>(null);

  constructor() {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    if (!id) {
      this.loading.set(false);
      this.error.set('Missing dog id.');
      return;
    }

    this.dogs.getById(id).subscribe({
      next: (dog) => {
        this.dog.set(dog);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error.set('That dog could not be found.');
      },
    });
  }
}
