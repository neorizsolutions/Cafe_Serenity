export type GuestReview = {
  author: string;
  rating: 1 | 2 | 3 | 4 | 5;
  excerpt: string;
  url?: string;
};

// Written reviews among the first 24 Kakkanad Google Maps entries, checked 30 December 2026.
// Keep the original display names, ratings and wording in listing order.
export const guestReviews: readonly GuestReview[] = [
  {
    author: 'Shibin Ak',
    rating: 4,
    excerpt: 'Last time they served Hyderabadi, thalappakkatti, chettinad and rawther biriyani.',
    url: 'https://maps.app.goo.gl/64hGKtKvEWx78hwAA',
  },
  {
    author: 'Tom',
    rating: 5,
    excerpt: 'Nice tasty food served at a very fair price. Had Thalappakatti and Chembu biriyani from here, both tasted real nice 👌',
    url: 'https://maps.app.goo.gl/CB5L1k3FjxiTxGuw6',
  },
  {
    author: 'Hemanth Raj',
    rating: 5,
    excerpt: 'Tasty, budget friendly food spot for early morning hunt.',
    url: 'https://maps.app.goo.gl/Y5ADXmrGaKAxQGCs6',
  },
  {
    author: 'Amal Judeson',
    rating: 5,
    excerpt: 'Don’t think twice if you’re looking for affordable food spots near civil station.worth for that rate',
  },
  {
    author: 'THE BUG.',
    rating: 5,
    excerpt: 'Excellent food and service. They offer Chettinad, Rowther, and Thalapakatti styles at a great price but the dining space is a little small and congested.',
  },
  {
    author: 'Afzal Azad',
    rating: 5,
    excerpt: 'A perfect early morning spot in Kakkanad with a calm and refreshing vibe',
    url: 'https://maps.app.goo.gl/xNHN6iSm62Yb9Bha7',
  },
  { author: 'Fazil Mk', rating: 5, excerpt: 'Good food but low seating capacity' },
  {
    author: 'Mohammed Faiz',
    rating: 5,
    excerpt: 'The setup is small and food is served in disposable plates and you have to eat standing. The tea is superb btw.',
    url: 'https://maps.app.goo.gl/Mg6KG6hSCKbm4pc36',
  },
  { author: 'Abdul Shereef', rating: 5, excerpt: 'Affordable and tasty biriyani.' },
  { author: 'Rahul Anand', rating: 4, excerpt: 'Small place, great food!' },
  { author: 'Abhilash Abhi', rating: 5, excerpt: 'I like Food is god' },
  { author: 'Ajas Thelappally', rating: 5, excerpt: 'Nice one' },
  { author: 'Antonov Marshall', rating: 4, excerpt: 'Fast, Fresh Standing food counters' },
  { author: 'Athul Krishna nj', rating: 5, excerpt: 'The food is great!' },
];
