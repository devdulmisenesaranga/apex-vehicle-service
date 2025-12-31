import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { Wrench, CircleDot, Disc, Settings, Battery, Droplets, Wind, CheckCircle } from 'lucide-react';

const ServicesPage = () => {
  const services = [
    {
      title: 'Oil Change',
      description: 'Professional oil change service using premium quality oils.',
      price: 'From $39.99',
      icon: Droplets,
      features: ['Premium Oil', 'Filter Replacement', 'Fluid Check', 'Free Inspection']
    },
    {
      title: 'Tire Rotation',
      description: 'Extend tire life with professional rotation service.',
      price: 'From $29.99',
      icon: CircleDot,
      features: ['All 4 Tires', 'Balance Check', 'Pressure Adjustment', 'Alignment Check']
    },
    {
      title: 'Brake Service',
      description: 'Complete brake inspection and service for your safety.',
      price: 'From $79.99',
      icon: Disc,
      features: ['Pad Inspection', 'Rotor Check', 'Fluid Check', 'System Test']
    },
    {
      title: 'Full Tune-Up',
      description: 'Comprehensive vehicle tune-up for optimal performance.',
      price: 'From $149.99',
      icon: Settings,
      features: ['Complete Inspection', 'Filter Replacement', 'Fluid Top-Up', 'Performance Test']
    },
    {
      title: 'Battery Service',
      description: 'Battery testing, maintenance, and replacement.',
      price: 'From $19.99',
      icon: Battery,
      features: ['Battery Test', 'Terminal Cleaning', 'Installation', 'Warranty']
    },
    {
      title: 'AC Service',
      description: 'Keep cool with our AC maintenance and repair.',
      price: 'From $89.99',
      icon: Wind,
      features: ['System Check', 'Refrigerant Fill', 'Leak Detection', 'Performance Test']
    }
  ];

  return (
    <div className="pt-32 pb-20 px-4">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h1 className="text-5xl font-bold text-foreground mb-4">
            Our <span className="text-primary">Services</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Professional automotive services with transparent pricing and expert care
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => {
            const Icon = service.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                whileHover={{ y: -8 }}
              >
                <Card className="border-border bg-card shadow-card h-full hover:border-primary/50 transition-all">
                  <CardHeader>
                    <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                      <Icon className="w-7 h-7 text-primary" />
                    </div>
                    <CardTitle className="text-2xl">{service.title}</CardTitle>
                    <CardDescription className="text-muted-foreground">
                      {service.description}
                    </CardDescription>
                    <div className="pt-4">
                      <span className="text-2xl font-bold text-primary">{service.price}</span>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      {service.features.map((feature, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />
                          <span className="text-sm text-muted-foreground">{feature}</span>
                        </div>
                      ))}
                    </div>
                    <Button asChild className="w-full bg-primary hover:bg-primary/90">
                      <Link to="/book">Book Now</Link>
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ServicesPage;
