// Default values for every editable site setting. Pure module (no Next.js
// imports) so it can be shared by the app, the seed script and the admin UI.

import { DEFAULT_HOURS } from './hours'

export interface ReviewEntry {
  name: string
  text: string
  rating: number
  source?: string
  date?: string
}

export const DEFAULT_REVIEWS: ReviewEntry[] = [
  {
    name: 'Melodie',
    rating: 5,
    source: 'Google',
    text: 'We tried Tadka 96 and really liked it. I had the chicken tikka masala and my husband had the butter chicken, both were flavorful and came with basmati rice and naan. I like that you can pick your spice level, which makes a big difference. I also got a plain lassi, and it was really good and perfect for cooling down.',
  },
  {
    name: 'Google reviewer',
    rating: 5,
    source: 'Google',
    text: 'We were traveling to Houston from Galveston and stopped in League City to eat at Tadka 96 and the food was absolutely amazing. We ordered butter chicken, chicken kadai, chicken biryani, and daal tadka — everything had excellent flavor and tasted authentic. The staff was very nice and welcoming. Highly recommended!',
  },
  {
    name: 'Kayla Derks',
    rating: 5,
    source: 'Google',
    text: 'How have I not been to TADKA 96 before today?! The food was AMAZING!!! We ordered the tadka fries, chicken kadai, loaded chicken fries, and garlic naan. Every dish was bursting with flavor! The kadai was savory, bold, and spicy. I absolutely will be going back. Also, they were so kind!',
  },
]

export const DEFAULT_DOORDASH_URL = 'https://www.doordash.com/store/tadka-96-league-city-36384499/81527146/'
export const DEFAULT_UBEREATS_URL = 'https://www.ubereats.com/store/tadka-96/ifUyGqnpWVm1xzuxLeX8uw'

/** Placeholder links the original seed script stored; replaced on next deploy. */
export const LEGACY_PLACEHOLDER_URLS: Record<string, string[]> = {
  doordash_url: ['https://www.doordash.com/store/tadka-96-league-city-24517361/'],
  ubereats_url: ['https://www.ubereats.com/store/tadka-96/search'],
}

export const DEFAULT_SETTINGS: Record<string, string> = {
  restaurant_name: 'Tadka 96',
  address: '3003-A E League City Pkwy, League City, TX 77573',
  phone: '(281) 339-7449',
  email: 'official.tadka96@gmail.com',
  notification_email: '',
  instagram: 'https://instagram.com/official.tadka96',
  instagram_handle: '@official.tadka96',
  facebook: 'https://facebook.com/official.tadka96',
  facebook_handle: '@official.tadka96',
  tiktok_url: '',

  hours: JSON.stringify(DEFAULT_HOURS),
  special_hours: '[]',
  temporarily_closed: 'false',
  closed_message: 'We are temporarily closed. Please check back soon!',
  timezone: 'America/Chicago',

  announcement_enabled: 'false',
  announcement_text: '',
  announcement_link: '',
  announcement_style: 'promo',

  tagline_short: 'Where Flavor and Heart Meet',
  tagline_main: "Without Tadka, the Flavor's Not Over Yet!",
  tagline_hindi: 'Taste Abhi Baaki Hai, Tadka Ke Saath!',
  about_text:
    "Founded by a Mother-Son Duo, Tadka 96 is a culinary haven born from the dreams of a beloved community member and her late husband. Our restaurant embodies the fusion of Mom's culinary expertise and heartfelt dedication.",

  catering_available: 'true',
  catering_text: 'Make Your Party Unforgettable — Ask About Our Catering!',
  gratuity_note: 'A 10% gratuity will be added to parties of 4 or more.',
  menu_note: 'All chicken and meat items are 100% Halal certified. Spice levels customizable: Mild · Medium · Spicy.',

  online_order_url: '',
  doordash_url: DEFAULT_DOORDASH_URL,
  ubereats_url: DEFAULT_UBEREATS_URL,
  grubhub_url: '',

  google_maps_url: 'https://maps.google.com/?q=Tadka+96,+3003-A+E+League+City+Pkwy,+League+City,+TX+77573',
  google_review_url: 'https://maps.google.com/?q=Tadka+96+League+City+TX',
  google_rating: '4.8',
  google_review_count: '',
  reviews: JSON.stringify(DEFAULT_REVIEWS),
}

/** Keys the admin is allowed to write. */
export const SETTING_KEYS = Object.keys(DEFAULT_SETTINGS)
