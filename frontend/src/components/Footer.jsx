import { Link } from 'react-router-dom';
import {
  Building2,
  Mail,
  Phone,
  MapPin,
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
} from 'lucide-react';
import './Footer.css';

const QUICK_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Explore Houses', to: '/explore' },
  { label: 'About Us', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

const PROPERTY_TYPES = [
  { label: 'Apartments', to: '/explore?type=Apartment' },
  { label: 'Independent Houses', to: '/explore?type=Independent House' },
  { label: 'Luxury Villas', to: '/explore?type=Villa' },
  { label: 'Studio Apartments', to: '/explore?type=Studio Apartment' },
];

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div className="footer__brand-col">
          <Link to="/" className="footer__brand">
            <span className="footer__logo-mark">
              <Building2 size={20} strokeWidth={2.2} aria-hidden="true" />
            </span>
            <span className="footer__logo-text">
              Rent<span>ify</span>
            </span>
          </Link>
          <p className="footer__description">
            Rentify connects tenants with verified, move-in ready homes across
            top neighborhoods. Transparent pricing, effortless scheduling, and
            trusted property owners.
          </p>
          <div className="footer__socials" aria-label="Social media links">
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              className="footer__social-link"
              aria-label="Rentify on Facebook"
            >
              <Facebook size={18} />
            </a>
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noreferrer"
              className="footer__social-link"
              aria-label="Rentify on Twitter"
            >
              <Twitter size={18} />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="footer__social-link"
              aria-label="Rentify on Instagram"
            >
              <Instagram size={18} />
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noreferrer"
              className="footer__social-link"
              aria-label="Rentify on LinkedIn"
            >
              <Linkedin size={18} />
            </a>
          </div>
        </div>

        <div className="footer__col">
          <h3 className="footer__heading">Quick Links</h3>
          <ul className="footer__list">
            {QUICK_LINKS.map((link) => (
              <li key={link.label}>
                <Link to={link.to} className="footer__link">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer__col">
          <h3 className="footer__heading">Categories</h3>
          <ul className="footer__list">
            {PROPERTY_TYPES.map((item) => (
              <li key={item.label}>
                <Link to={item.to} className="footer__link">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer__col">
          <h3 className="footer__heading">Contact Us</h3>
          <ul className="footer__contact-list">
            <li>
              <MapPin size={17} className="footer__contact-icon" aria-hidden="true" />
              <span>420 Harborview Plaza, Suite 300, Austin, TX 78701</span>
            </li>
            <li>
              <Phone size={17} className="footer__contact-icon" aria-hidden="true" />
              <a href="tel:+919359698017" className="footer__link">
                +91 9359698017
              </a>
            </li>
            <li>
              <Mail size={17} className="footer__contact-icon" aria-hidden="true" />
              <a href="mailto:rushisahane222@gmail.com" className="footer__link">
                rushisahane222@gmail.com
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer__bottom">
        <div className="container footer__bottom-inner">
          <p>&copy; {new Date().getFullYear()} Rentify Inc. All rights reserved.</p>
          <div className="footer__legal">
            <Link to="/about">Privacy Policy</Link>
            <Link to="/about">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
