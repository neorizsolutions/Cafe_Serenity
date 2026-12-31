import { BIRIYANI_NAMES } from '@/data/cafe-menu/items';
import { CONTACT_DETAILS, FULL_ADDRESS, HOURS } from '@/constants';

export const FAQS = [
  { id: 'hours', question: 'When are you open?', answer: `We’re open ${HOURS.label}. For holiday changes or a particular dish, call ${CONTACT_DETAILS.phone} before you set out.` },
  { id: 'breakfast', question: 'What can I get for breakfast?', answer: 'Try idli or medu vada with a glass of chaaya. Ask the counter about sides and which items are ready when you arrive.' },
  { id: 'lunch', question: 'When is biriyani available?', answer: 'We serve biriyani for lunch. The selection can change. Call or WhatsApp us for the day’s varieties and serving time.' },
  { id: 'varieties', question: 'Which biriyanis are on the menu?', answer: BIRIYANI_NAMES.join(', ') + '. Availability varies by day.' },
  { id: 'portion', question: 'What’s the difference between Half and Full?', answer: 'Half is a smaller serving of biriyani for a lighter lunch. Choose Full for a larger meal. Ask about the sides included today.' },
  { id: 'snacks', question: 'Can I buy a single snack or sweet?', answer: 'Yes, we sell snacks and sweets by the piece. Try a Parippu Vada or a Sukhiyan with your chaaya.' },
  { id: 'location', question: 'How do I find Café Serenity?', answer: FULL_ADDRESS + '. Look for the gold Café Serenity sign near Civil Station.' },
  { id: 'counter', question: 'Is there room to sit down?', answer: 'We’re a small counter café with limited space. You may need to stand to eat. If you need a seat or step-free access, call ahead to check.' },
  { id: 'pickup', question: 'Can I take food away?', answer: 'Ask at the counter for takeaway. For pickup arrangements, packaging charges or delivery enquiries, message the café before travelling.' },
  { id: 'payment', question: 'Can I order or pay online?', answer: 'This site lets you browse and send an enquiry. A WhatsApp message does not confirm an order. Please check payment options with the team.' },
  { id: 'diet', question: 'How do I check ingredients or allergens?', answer: 'Speak with our kitchen team about ingredients, preparation and possible cross-contact before ordering.' },
];
