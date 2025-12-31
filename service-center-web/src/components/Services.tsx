import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Wrench, CircleDot, Disc, Settings } from 'lucide-react';

const Services = () => {
  const services = [
    {
      title: 'Oil Change',
      description: 'Quick and efficient oil changes to keep your engine running smoothly.',
      icon: Wrench
    },
    {
      title: 'Tire Rotation',
      description: 'Ensure even wear and extend the life of your tires.',
      icon: CircleDot
    },
    {
      title: 'Brake Inspection',
      description: 'Comprehensive brake checks for safety and performance.',
      icon: Disc
    },
    {
      title: 'Full Tune-Up',
      description: 'Complete vehicle tune-up for optimal performance.',
      icon: Settings
    }
  ];

  return (
    <section className="py-20 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl font-bold text-foreground mb-4">
            Our <span className="text-primary">Services</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Comprehensive automotive services to keep your vehicle in top condition
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((service, index) => {
            const Icon = service.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                whileHover={{ y: -8, scale: 1.02 }}
                viewport={{ once: true }}
              >
                <Card className="border-border bg-card hover:border-primary/50 transition-all h-full shadow-card">
                  <CardHeader className="text-center pb-4">
                    <div className="mx-auto mb-4 w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center">
                      <Icon className="w-7 h-7 text-primary" />
                    </div>
                    <CardTitle className="text-lg">{service.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-muted-foreground text-center">
                      {service.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Services;
