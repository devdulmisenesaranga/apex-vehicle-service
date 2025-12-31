import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ArrowRight, Wrench } from 'lucide-react';

const Hero = () => {
  return (
    <section className="pt-32 pb-20 px-4 relative overflow-hidden bg-[url('/service_center_bg.png')] bg-cover bg-center bg-no-repeat">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-xs" />
      
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-full border border-primary/20"
          >
            <Wrench className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-primary">Professional Auto Care</span>
          </motion.div>

          <motion.h1 
            className="text-5xl md:text-7xl font-bold text-foreground"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            Your Trusted
            <br />
            <span className="text-primary">Service Center</span>
          </motion.h1>

          <motion.p 
            className="text-xl text-muted-foreground max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            Expert vehicle maintenance and repairs. Fast, reliable, and affordable services to keep you on the road with confidence.
          </motion.p>

          <motion.div 
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <Button asChild size="lg" className="bg-primary hover:bg-primary/90 shadow-glow group">
              <Link to="/book" className="flex items-center gap-2">
                Book Service Now
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="border-border hover:bg-muted">
              <Link to="/services">View Services</Link>
            </Button>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
