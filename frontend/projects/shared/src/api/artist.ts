import { DescriptionTranslation, Language } from './language';
import { ObjectReference, Reference } from './reference';

/** Where and when an artist plays, as much of it as is known. */
export interface Concert<Place> {
  stage: Place | null;
  date: string | null;
  time: string | null;
}

export interface Artist {
  id: string;
  name: string;
  images: string[];
  concert: Concert<ObjectReference>;
  created_at: string;
  updated_at: string;
}

export interface ArtistForm extends Artist {
  /** None, or one for every language. */
  translations: DescriptionTranslation[];
}

export interface ArtistDetails {
  id: string;
  name: string;
  description: string | null;
  language: Language;
  images: string[];
  concert: Concert<Reference>;
}

export interface ArtistRequest {
  name: string;
  translations: DescriptionTranslation[];
  images: string[];
  concert: Concert<ObjectReference>;
}
