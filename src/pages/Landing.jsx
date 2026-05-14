import { Link } from 'react-router-dom';
import { tools } from '../tools.js';

export default function Landing() {
  return (
    <main className="landing">
      <header className="landing-hero">
        <h1>Perth MAPP Important Tools</h1>
        <p>A growing collection of small, single-purpose tools.</p>
      </header>

      <section className="tool-grid">
        {tools.map((tool) => (
          <Link key={tool.slug} to={`/${tool.slug}`} className="tool-card">
            <div className="tool-card__emoji" aria-hidden>{tool.emoji}</div>
            <h2 className="tool-card__name">{tool.name}</h2>
            <p className="tool-card__tagline">{tool.tagline}</p>
            <span className={`tool-card__status tool-card__status--${tool.status}`}>
              {tool.status}
            </span>
          </Link>
        ))}
      </section>

      <footer className="landing-footer">
        <p>More tools coming soon.</p>
      </footer>
    </main>
  );
}
