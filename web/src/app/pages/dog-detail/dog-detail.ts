import { Component, inject } from '@angular/core';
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

  loading = true;
  error: string | null = null;
  dog: Dog | null = null;

  constructor() {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    if (!id) {
      this.loading = false;
      this.error = 'Missing dog id.';
      return;
    }

    this.dogs.getById(id).subscribe({
      next: (dog) => {
        this.dog = dog;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.error = 'That dog could not be found.';
      },
    });
  }
}
