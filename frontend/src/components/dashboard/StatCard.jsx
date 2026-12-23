import { createElement } from 'react';
import './StatCard.css';

function StatCard({ icon, label, value, tone = 'navy' }) {
  return (
    <article className="stat-card">
      <div className={`stat-card__icon stat-card__icon--${tone}`}>
        {icon ? createElement(icon, { size: 22, 'aria-hidden': true }) : null}
      </div>
      <div className="stat-card__body">
        <span className="stat-card__label">{label}</span>
        <strong className="stat-card__value">{value}</strong>
      </div>
    </article>
  );
}

export default StatCard;
