export interface CafeMenuItem {
  malayalam?: string;
  aliases?: string[];
  id: string;
  name: string;
  price: number;
  description: string;
  category: 'biriyani' | 'snacks';
  portions?: { half: number; full: number };
}

export interface NavigationItem {
  label: string;
  href: string;
}

export interface ContactDetails {
  phone: string;
  whatsapp: string;
  email: string;
  address: {
    street: string;
    locality: string;
    city: string;
    state: string;
    zipCode: string;
  };
  geo: {
    lat: number;
    lng: number;
  };
}
