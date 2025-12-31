import { motion } from 'framer-motion';
import Hero from '@/components/Hero';
import About from '@/components/About';
import Services from '@/components/Services';
import Testimonials from '@/components/Testimonials';
import ChatPopup from '@/components/ChatPopup';

const Index = () => {
  return (
    <motion.main
      initial="hidden"
      animate="visible"
      variants={{
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { duration: 0.5 } }
      }}
    >
      <Hero />
      <About />
      <Services />
      <Testimonials />

      <ChatPopup />
    </motion.main>
  );
};

export default Index;
