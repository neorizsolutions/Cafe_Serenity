import Link from 'next/link';
import { FAQS } from '@/data/faqs';
import { constructMetadata, getFAQSchema } from '@/utils/seo';
import { CONTACT_DETAILS, HOURS } from '@/constants';

export const metadata = constructMetadata({
  title: 'Breakfast, Biriyani & Visiting FAQs',
  description: 'Opening hours, biriyani availability, serving sizes, takeaway and visiting our counter near Civil Station in Kakkanad.',
  path: '/faq',
});

export default function FAQPage() {
  return <>
    <section className="brand-page-intro editorial">
      <div><h1>Before you<br /><span>visit.</span></h1><p>Kakkanad · {HOURS.label}</p></div>
    </section>
    <section className="brand-faq-page editorial" aria-label="Frequently asked questions">
      <div className="brand-faq-list">{FAQS.map(({ id, question, answer }) =>
        <details key={id} id={id}>
          <summary>{question}<span className="editorial-faq-plus" aria-hidden="true">+</span></summary>
          <p>{answer}</p>
        </details>)}
      </div>
      <div className="brand-faq-help">
        <h2>Still have a question?</h2>
        <p><Link href="/contact">Find our counter in Kakkanad ↗</Link></p>
        <a href={CONTACT_DETAILS.whatsapp} className="brand-button">Ask on WhatsApp ↗</a>
      </div>
    </section>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(getFAQSchema(FAQS)).replace(/</g, '\\u003c') }} />
  </>;
}
