import { Metadata } from 'next';
import { SEO_DEFAULTS, BUSINESS_NAME, CONTACT_DETAILS, HOURS, REVIEWS } from '../constants';

interface MetadataProps {
  title?: string;
  description?: string;
  path?: string;
}

export function constructMetadata({
  title,
  description,
  path = '',
}: MetadataProps = {}): Metadata {
  const metaTitle = title ? `${title} | ${BUSINESS_NAME}` : SEO_DEFAULTS.title;
  const metaDescription = description || SEO_DEFAULTS.description;
  const canonicalUrl = `${SEO_DEFAULTS.baseUrl}${path}`;
  const ogImage = path ? '/share' + path : SEO_DEFAULTS.ogImage;

  return {
    metadataBase: new URL(SEO_DEFAULTS.baseUrl),
    title: metaTitle,
    description: metaDescription,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: metaTitle,
      description: metaDescription,
      url: canonicalUrl,
      siteName: SEO_DEFAULTS.siteName,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: metaTitle,
        },
      ],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: metaTitle,
      description: metaDescription,
      images: [ogImage],
    },
    robots: { index: true, follow: true },
  };
}

// JSON-LD Structured Data Schema Exporters

export function getCafeSchema() {
  const { address, geo, phone } = CONTACT_DETAILS;
  return {
    '@context': 'https://schema.org',
    '@type': 'CafeOrCoffeeShop',
    '@id': SEO_DEFAULTS.baseUrl + '/#cafe',
    name: BUSINESS_NAME,
    url: SEO_DEFAULTS.baseUrl,
    menu: SEO_DEFAULTS.baseUrl + '/cafe-menu',
    hasMap: REVIEWS,
    image: SEO_DEFAULTS.baseUrl + SEO_DEFAULTS.ogImage,
    telephone: phone,
    email: CONTACT_DETAILS.email,
    servesCuisine: ['Kerala', 'South Indian'],
    address: {
      '@type': 'PostalAddress', streetAddress: address.street,
      addressLocality: address.locality + ', ' + address.city, addressRegion: address.state,
      postalCode: address.zipCode, addressCountry: 'IN',
    },
    geo: { '@type': 'GeoCoordinates', latitude: geo.lat, longitude: geo.lng },
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: HOURS.opens, closes: HOURS.closes,
    },
  };
}

export function getFAQSchema(faqs: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': faqs.map((faq) => ({
      '@type': 'Question',
      'name': faq.question,
      'acceptedAnswer': {
        '@type': 'Answer',
        'text': faq.answer,
      },
    })),
  };
}
