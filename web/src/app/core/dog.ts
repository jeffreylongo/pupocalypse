export interface Dog {
  id: string;
  provider: string;
  name: string;
  species?: string | null;
  breed?: string | null;
  breedSecondary?: string | null;
  isMixedBreed?: boolean | null;
  age?: string | null;
  sex?: string | null;
  size?: string | null;
  color?: string | null;
  description?: string | null;
  photos: string[];
  city?: string | null;
  state?: string | null;
  postalCode?: string | null;
  distanceMiles?: number | null;
  organizationName: string;
  organizationUrl?: string | null;
  organizationEmail?: string | null;
  organizationPhone?: string | null;
  adoptionUrl?: string | null;
  sourceUrl?: string | null;
  status?: string | null;
  updatedAt?: string | null;
}

export interface DogSearchResult {
  items: Dog[];
  total: number;
  page: number;
  limit: number;
}

export interface DogSearchQuery {
  postalCode: string;
  distance?: number | null;
  breed?: string | null;
  age?: string | null;
  size?: string | null;
  sex?: string | null;
  page?: number;
  limit?: number;
}
