import { ShieldCheck, CalendarCheck2, BadgeDollarSign, Lock } from 'lucide-react';
import './WhyChooseUs.css';

const FEATURES = [
  {
    icon: ShieldCheck,
    title: 'Verified Properties',
    description:
      'Every listing is inspected and verified for accuracy, ownership, and move-in quality before going live.',
  },
  {
    icon: CalendarCheck2,
    title: 'Easy Booking',
    description:
      'Schedule private tours, submit applications, and confirm your next rental in just a few streamlined steps.',
  },
  {
    icon: BadgeDollarSign,
    title: 'Affordable Rentals',
    description:
      'Transparent monthly pricing with zero hidden brokerage surprises across every neighborhood and budget.',
  },
  {
    icon: Lock,
    title: 'Secure Platform',
    description:
      'Protected accounts, encrypted communications, and trusted landlord profiles keep every rental worry-free.',
  },
];

function WhyChooseUs() {
  return (
    <section className="section why-us" id="why-choose-us">
      <div className="container">
        <div className="section-header section-header--center">
          <span className="section-eyebrow">Why Rentify</span>
          <h2 className="section-title">Why Choose Us</h2>
          <p className="section-subtitle">
            We combine curated listings with a modern rental experience designed
            around trust, clarity, and speed.
          </p>
        </div>

        <div className="why-us__grid">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <article key={feature.title} className="why-us__card">
                <div className="why-us__icon-wrap">
                  <Icon size={24} strokeWidth={2} aria-hidden="true" />
                </div>
                <h3 className="why-us__card-title">{feature.title}</h3>
                <p className="why-us__card-desc">{feature.description}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default WhyChooseUs;
