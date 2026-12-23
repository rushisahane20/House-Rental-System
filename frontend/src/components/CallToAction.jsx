import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import './CallToAction.css';

function CallToAction() {
  return (
    <section className="cta-section">
      <div className="container">
        <div className="cta-banner">
          <div className="cta-banner__content">
            <span className="cta-banner__badge">
              <Sparkles size={15} aria-hidden="true" />
              Over 2,400+ Verified Homes Available
            </span>
            <h2 className="cta-banner__title">
              Ready to Find Your Dream Home?
            </h2>
            <p className="cta-banner__subtitle">
              Browse curated apartments, family houses, coastal villas, and
              modern studios tailored to your lifestyle and budget.
            </p>
          </div>
          <div className="cta-banner__actions">
            <Link to="/explore" className="btn btn--accent cta-banner__btn">
              Explore Properties
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default CallToAction;
