import { Destination, Package, Testimonial } from './types';

export const DESTINATIONS: Destination[] = [
  {
    id: '1',
    name: 'Swiss Alps',
    region: 'Europe',
    description: 'Breathtaking peaks and pristine lakes for the ultimate mountain escape.',
    image: 'https://images.unsplash.com/photo-1531310197839-ccf54634509e?auto=format&fit=crop&q=80&w=800',
    type: 'adventure',
    price: 1200
  },
  {
    id: '2',
    name: 'Bali, Indonesia',
    region: 'Asia',
    description: 'Tropical paradise with lush jungles, spiritual temples, and golden beaches.',
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&q=80&w=800',
    type: 'luxury',
    price: 850
  },
  {
    id: '3',
    name: 'Kyoto, Japan',
    region: 'Asia',
    description: 'A timeless journey through ancient shrines and serene zen gardens.',
    image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&q=80&w=800',
    type: 'cultural',
    price: 1500
  },
  {
    id: '4',
    name: 'Santorini, Greece',
    region: 'Europe',
    description: 'Iconic white-washed buildings overlooking the deep blue Aegean Sea.',
    image: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&q=80&w=800',
    type: 'luxury',
    price: 1100
  },
  {
    id: '5',
    name: 'Patagonia, Chile',
    region: 'South America',
    description: 'Untamed wilderness featuring glaciers, fjords, and rugged mountains.',
    image: 'https://images.unsplash.com/photo-1517059224940-d4af9eec41b7?auto=format&fit=crop&q=80&w=800',
    type: 'nature',
    price: 1800
  },
  {
    id: '6',
    name: 'Marrakech, Morocco',
    region: 'Africa',
    description: 'Vibrant souks, stunning palaces, and the gateway to the Sahara.',
    image: 'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?auto=format&fit=crop&q=80&w=800',
    type: 'cultural',
    price: 950
  }
];

export const PACKAGES: Package[] = [
  {
    id: 'p1',
    destination: 'Swiss Alps Expedition',
    duration: '7 Days',
    price: 2499,
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=800',
    highlights: ['Glacier Trekking', 'Luxury Chalet Stay', 'Private Ski Lessons'],
    includes: ['Accommodation', 'Meals', 'Equipment', 'Guide'],
    itinerary: [
      { day: 1, title: 'Arrival in Zermatt', description: 'Check-in to your luxury chalet with Matterhorn views.' },
      { day: 2, title: 'Glacier Paradise', description: 'Take the highest cable car in Europe to the glacier.' },
      { day: 3, title: 'Alpine Trekking', description: 'A guided hike through the Gornergrat ridge.' }
    ]
  },
  {
    id: 'p2',
    destination: 'Bali Zen Retreat',
    duration: '10 Days',
    price: 1850,
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&q=80&w=800',
    highlights: ['Yoga Workshops', 'Temple Tours', 'Beachfront Villa'],
    includes: ['Accommodation', 'Yoga Sessions', 'Spa Treatments', 'Airport Transfers'],
    itinerary: [
      { day: 1, title: 'Ubud Welcome', description: 'Settle into your jungle retreat.' },
      { day: 2, title: 'Sacred Monkey Forest', description: 'Explore the ancient temples and wildlife.' },
      { day: 3, title: 'Tegalalang Rice Terrace', description: 'Sunrise walk through the iconic terraces.' }
    ]
  },
  {
    id: 'p3',
    destination: 'Kyoto Heritage Tour',
    duration: '6 Days',
    price: 2100,
    rating: 5.0,
    image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&q=80&w=800',
    highlights: ['Tea Ceremony', 'Geisha District Walk', 'Zen Meditation'],
    includes: ['Accommodation', 'Cultural Fees', 'Local Guide', 'Transport'],
    itinerary: [
      { day: 1, title: 'Gion Evening', description: 'Discover the magic of the historic Geisha district.' },
      { day: 2, title: 'Arashiyama Bamboo Grove', description: 'A morning walk through the towering bamboo.' },
      { day: 3, title: 'Kinkaku-ji Temple', description: 'Visit the stunning Golden Pavilion.' }
    ]
  }
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 't1',
    name: 'Sarah Jenkins',
    role: 'Adventure Enthusiast',
    content: 'The Swiss Alps trip was life-changing. Every detail was handled with such care and professionalism.',
    avatar: 'https://i.pravatar.cc/150?u=sarah'
  },
  {
    id: 't2',
    name: 'Marcus Chen',
    role: 'Luxury Traveler',
    content: 'Vanguard Travels redefined luxury for me. The Bali retreat was perfectly curated for relaxation.',
    avatar: 'https://i.pravatar.cc/150?u=marcus'
  },
  {
    id: 't3',
    name: 'Elena Rodriguez',
    role: 'Cultural Explorer',
    content: 'The Kyoto tour felt authentic and deeply moving. I learned so much about the local heritage.',
    avatar: 'https://i.pravatar.cc/150?u=elena'
  }
];
