import { ArrowLeft } from 'lucide-react';
import { Link } from 'wouter';

export default function NotFound() {
  return (
    <section className="page" data-testid="page-not-found">
      <div className="empty-state">
        <div className="empty-state-content">
          <div className="kicker">404 / missing page</div>
          <h2>This page wandered off.</h2>
          <p>There is no notebook entry here yet. The rest of the portfolio is still close by.</p>
          <div className="actions" style={{ justifyContent: 'center', marginTop: 24 }}>
            <Link href="/" className="button primary" data-testid="link-not-found-home"><ArrowLeft size={15} /> Back home</Link>
          </div>
        </div>
      </div>
    </section>
  );
}