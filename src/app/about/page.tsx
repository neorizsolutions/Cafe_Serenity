import AboutSection from '@/components/home/AboutSection';
import { constructMetadata } from '@/utils/seo';
export const metadata = constructMetadata({title:'Our Kakkanad Café',description:'Get to know our breakfast counter near Civil Station, from the first chaaya of the morning to biriyani at lunch.',path:'/about'});
export default function AboutPage(){ return <AboutSection />; }
