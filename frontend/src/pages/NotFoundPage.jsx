import { Link } from 'react-router-dom';

function NotFoundPage() {
  return (
    <section className="container" style={{ textAlign: 'center', padding: '4rem 1rem' }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>404 - Page Not Found</h1>
      <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.5rem' }}>
        The page you are looking for does not exist.
      </p>
      <Link to="/" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
        Return Home
      </Link>
    </section>
  );
}

export default NotFoundPage;
