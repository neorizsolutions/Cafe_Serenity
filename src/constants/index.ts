import type { NavigationItem, ContactDetails } from '../types';

export const BUSINESS_NAME = 'Café Serenity';

export const NAVIGATION_LINKS: NavigationItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Our Menu', href: '/cafe-menu' },
  { label: 'About', href: '/about' },
  { label: 'Food Guide', href: '/blog' },
  { label: 'Contact', href: '/contact' },
];

export const CONTACT_DETAILS: ContactDetails = {
  phone: '+91 62383 73094',
  email: 'cafeserenity.in@gmail.com',
  whatsapp: 'https://wa.me/916238373094',
  address: {
    street: 'Near Civil Station, Echamuku, Kunnumpuram',
    locality: 'Kakkanad',
    city: 'Kochi',
    state: 'Kerala',
    zipCode: '682030',
  },
  geo: {
    lat: 10.0167034,
    lng: 76.3452048,
  },
};

export const HOURS = { opens: '05:00', closes: '15:00', label: '5 am – 3 pm daily' } as const;
const { street, locality, city, state, zipCode } = CONTACT_DETAILS.address;
export const FULL_ADDRESS = [street, locality, city, state + ' ' + zipCode].join(', ');
export const PHONE_LINK = 'tel:' + CONTACT_DETAILS.phone.replace(/\s/g, '');
export const EMAIL_LINK = 'mailto:' + CONTACT_DETAILS.email;
export const DIRECTIONS = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(BUSINESS_NAME + ', ' + FULL_ADDRESS);
export const REVIEWS = 'https://www.google.com/maps/place/Caf%C3%A9+Serenity/@10.0167034,76.3452048,816m/data=!3m1!1e3!4m8!3m7!1s0x3b080d00077964b7:0x6a65ca321f1c1ad7!8m2!3d10.0167034!4d76.3452048!9m1!1b1!16s%2Fg%2F11ms3_yxt6';
export const askCafe = (message: string) => CONTACT_DETAILS.whatsapp + '?text=' + encodeURIComponent(message);

export const SEO_DEFAULTS = {
  title: 'Café Serenity | Kerala Breakfast & Biriyani in Kakkanad, Kochi',
  description: 'Find idli, vada, chaaya and regional biriyani near Civil Station, Kakkanad. Open 5 am to 3 pm daily. Browse our menu and get directions.',
  baseUrl: 'https://www.cafeserenity.in',
  siteName: 'Café Serenity',
  ogImage: '/share/home',
};
