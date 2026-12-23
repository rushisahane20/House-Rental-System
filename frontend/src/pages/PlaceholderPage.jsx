import { Link } from 'react-router-dom';
import { ArrowLeft, Sparkles } from 'lucide-react';
import './PlaceholderPage.css';

function PlaceholderPage({ badge, title, description }) {
  return (
    <section className="placeholder-page">
      <div className="container">
        <div className="placeholder-card">
          <span className="section-eyebrow">
            <Sparkles size={14} aria-hidden="true" />
            {badge}
          </span>
          <h1 className="placeholder-card__title">{title}</h1>
          <p className="placeholder-card__desc">{description}</p>
          <Link to="/" className="btn btn--primary">
            <ArrowLeft size={17} aria-hidden="true" />
            Back to Homepage
          </Link>
        </div>
      </div>
    </section>
  );
}

export default PlaceholderPage;
