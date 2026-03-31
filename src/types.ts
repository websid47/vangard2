export interface Destination {
  id: string;
  name: string;
  region: string;
  description: string;
  image: string;
  type: 'adventure' | 'luxury' | 'cultural' | 'nature';
  price: number;
}

export interface Package {
  id: string;
  destination: string;
  duration: string;
  price: number;
  rating: number;
  image: string;
  highlights: string[];
  itinerary: { day: number; title: string; description: string }[];
  includes: string[];
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  content: string;
  avatar: string;
}

export interface UserProfile {
  uid: string;
  email: string | null;
  role: 'admin' | 'user';
}
