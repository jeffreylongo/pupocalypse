import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home';
import { AboutComponent } from './pages/about/about';
import { StoreComponent } from './pages/store/store';
import { ContactComponent } from './pages/contact/contact';
import { SearchComponent } from './pages/search/search';
import { DogDetailComponent } from './pages/dog-detail/dog-detail';
import { SavedComponent } from './pages/saved/saved';
import { PrivacyComponent } from './pages/privacy/privacy';
import { TermsComponent } from './pages/terms/terms';

export const routes: Routes = [
  {
    path: '',
    component: HomeComponent,
    pathMatch: 'full',
    title: 'Pupocalypse — Florida Dog Rescue & Adoption',
  },
  { path: 'about', component: AboutComponent, title: 'About — Pupocalypse' },
  { path: 'store', component: StoreComponent, title: 'Store — Pupocalypse' },
  { path: 'contact', component: ContactComponent, title: 'Contact — Pupocalypse' },
  { path: 'search', component: SearchComponent, title: 'Find a Dog — Pupocalypse' },
  { path: 'saved', component: SavedComponent, title: 'Saved Dogs — Pupocalypse' },
  { path: 'dogs/:id', component: DogDetailComponent, title: 'Dog Details — Pupocalypse' },
  { path: 'privacy', component: PrivacyComponent, title: 'Privacy Policy — Pupocalypse' },
  { path: 'terms', component: TermsComponent, title: 'Terms of Service — Pupocalypse' },
  { path: '**', redirectTo: '' },
];
