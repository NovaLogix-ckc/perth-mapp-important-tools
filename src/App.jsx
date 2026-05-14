import { Routes, Route, Link, useLocation } from 'react-router-dom';
import Landing from './pages/Landing.jsx';
import LunchWheel from './pages/LunchWheel.jsx';

export default function App() {
  const location = useLocation();
  const isHome = location.pathname === '/';

  return (
    <div className="app-shell">
      {!isHome && (
        <header className="app-header">
          <Link to="/" className="back-link">← All tools</Link>
        </header>
      )}
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/lunch-wheel" element={<LunchWheel />} />
        <Route path="*" element={<Landing />} />
      </Routes>
    </div>
  );
}
