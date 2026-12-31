import ContactSection from '@/components/home/ContactSection';
import { constructMetadata } from '@/utils/seo';
export const metadata = constructMetadata({title:'Contact & Directions in Kakkanad',description:'Visit Café Serenity near Civil Station, Kakkanad. Open daily from 5 am to 3 pm. Find directions, call or ask about takeaway.',path:'/contact'});
export default function ContactPage(){ return <ContactSection standalone />; }
