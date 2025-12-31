import { useState } from 'react';
import type { FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { useQuery } from '@tanstack/react-query';

interface FormData {
  name: string;
  email: string;
  phone: string;
  vehicleNumber: string;
  vehicleType: string;
  services: string[];
  description: string;
  date: string;
  time: string;
}

interface ServiceType {
  ser_type_id: number;
  ser_type_name: string;
  // ser_type_description: string;
  // ser_type_price_value: number;
  // ser_type_price_added_date: string;
}

interface ServiceResponse {
  status: string;
  message: string;
  servicetype_details: ServiceType[];
}

const API_URL = import.meta.env.VITE_API_URL;

const fetchService = async (): Promise<ServiceResponse> => {
  const res = await fetch(`${API_URL}/loadServiceTypes.php`);
  if (!res.ok) throw new Error("Failed to fetch");
  return res.json();
};

const Booking = () => {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    phone: '',
    vehicleNumber: '',
    vehicleType: '',
    services: [],
    description: '',
    date: '',
    time: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data, isLoading, isError } = useQuery<ServiceResponse, Error>({
    queryKey: ["serviceTypes"],
    queryFn: fetchService,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  const services = data?.servicetype_details || [];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleServiceToggle = (serviceId: number) => {
    const serviceIdStr = serviceId.toString();
    setFormData(prev => ({
      ...prev,
      services: prev.services.includes(serviceIdStr)
        ? prev.services.filter(s => s !== serviceIdStr)
        : [...prev.services, serviceIdStr]
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!formData.name) {
      toast.error('Please enter name');
      return;
    }
    if (!formData.phone) {
      toast.error('Please enter mobile');
      return;
    }
    if (!formData.vehicleNumber) {
      toast.error('Please enter vehicle number');
      return;
    }
    if (!formData.vehicleType) {
      toast.error('Please enter vehicle type');
      return;
    }
    if (!formData.date) {
      toast.error('Please enter date');
      return;
    }
    if (formData.services.length === 0) {
      toast.error('Please select at least one service');
      return;
    }

    setIsSubmitting(true);

    try {
      const appointmentData = {
        customer_name: formData.name,
        customer_mobile: formData.phone,
        vehicle_nb: formData.vehicleNumber,
        vehicle_type: formData.vehicleType,
        appointment_req_date: formData.date,
        appointment_req_time: formData.time || '09:00',
        assigned_service_types: formData.services.map(s => parseInt(s)),
        appointment_description: formData.description
      };

      const response = await fetch(`${API_URL}/addAppointment.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(appointmentData)
      });

      const result = await response.json();

      if (result.status === 'success') {
        toast.success('Booking submitted successfully! We\'ll contact you soon.');
        setFormData({
          name: '',
          email: '',
          phone: '',
          vehicleNumber: '',
          vehicleType: '',
          services: [],
          description: '',
          date: '',
          time: ''
        });
      } else {
        toast.error(result.message || 'Failed to submit booking. Please try again.');
      }
    } catch (error) {
      toast.error('An error occurred. Please try again later.');
      console.error('Booking error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="pt-32 pb-20 px-4 min-h-screen">
      <motion.div
        className="max-w-3xl mx-auto"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <Card className="border-border bg-card shadow-card">
          <CardHeader className="text-center pb-8">
            <CardTitle className="text-4xl">
              Book Your <span className="text-primary">Service</span>
            </CardTitle>
            <p className="text-muted-foreground mt-2">Fill out the form below to schedule your appointment</p>
          </CardHeader>
          <CardContent className="p-8">
            <div className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    type="text"
                    name="name"
                    placeholder="Enter your name"
                    value={formData.name}
                    onChange={handleChange}
                    className="border-border bg-input"
                    required
                  />
                </div>
                {/* <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleChange}
                    className="border-border bg-input"
                  />
                </div> */}
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    type="tel"
                    name="phone"
                    placeholder="Enter your phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="border-border bg-input"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="vehicleNumber">Vehicle Number</Label>
                  <Input
                    id="vehicleNumber"
                    type="text"
                    name="vehicleNumber"
                    placeholder="e.g., ABC-1234"
                    value={formData.vehicleNumber}
                    onChange={handleChange}
                    className="border-border bg-input"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="vehicleType">Vehicle Type</Label>
                  <Input
                    id="vehicleType"
                    type="text"
                    name="vehicleType"
                    placeholder="e.g., Toyota Corolla"
                    value={formData.vehicleType}
                    onChange={handleChange}
                    className="border-border bg-input"
                    required
                  />
                </div>
              </div>

              <div className="space-y-3">
                <Label>Services (Select all that apply)</Label>
                {isLoading ? (
                  <div className="p-4 text-center text-muted-foreground">Loading services...</div>
                ) : isError ? (
                  <div className="p-4 text-center text-destructive">Failed to load services</div>
                ) : (
                  <div className="grid md:grid-cols-2 gap-4 p-4 border border-border rounded-lg bg-input/50">
                    {services.map((service) => (
                      <div key={service.ser_type_id} className="flex items-start space-x-2">
                        <Checkbox
                          id={`service-${service.ser_type_id}`}
                          checked={formData.services.includes(service.ser_type_id.toString())}
                          onCheckedChange={() => handleServiceToggle(service.ser_type_id)}
                        />
                        <div className="flex-1">
                          <Label
                            htmlFor={`service-${service.ser_type_id}`}
                            className="text-sm font-medium cursor-pointer"
                          >
                            {service.ser_type_name}
                          </Label>
                          {/* <p className="text-xs text-muted-foreground mt-1">
                            Rs. {service.ser_type_price_value.toLocaleString()}
                          </p> */}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  placeholder="Describe any specific issues or concerns with your vehicle..."
                  value={formData.description}
                  onChange={handleChange}
                  className="border-border bg-input min-h-[120px] resize-none"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="date">Date</Label>
                  <Input
                    id="date"
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    className="border-border bg-input"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="time">Time</Label>
                  <Input
                    id="time"
                    type="time"
                    name="time"
                    value={formData.time}
                    onChange={handleChange}
                    className="border-border bg-input"
                  />
                </div>
              </div>

              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button 
                onClick={handleSubmit}
                  className="w-full bg-primary hover:bg-primary/90 shadow-glow" 
                  size="lg"
                  disabled={isSubmitting || isLoading}
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Booking'}
                </Button>
              </motion.div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </section>
  );
};

export default Booking;