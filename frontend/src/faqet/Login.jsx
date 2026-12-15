import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../konteksti/auth';

export default function Login() {
  const { perdoruesi, ngarkohet, kyqu } = useAuth();
  const navigo = useNavigate();
  const [email, setEmail] = useState('');
  const [fjalekalimi, setFjalekalimi] = useState('');
  const [gabimi, setGabimi] = useState('');
  const [dergohet, setDergohet] = useState(false);

  if (!ngarkohet && perdoruesi) {
    return <Navigate to="/" replace />;
  }

  async function dergo(e) {
    e.preventDefault();
    setGabimi('');
    setDergohet(true);

    try {
      await kyqu(email, fjalekalimi);
      navigo('/', { replace: true });
    } catch (g) {
      setGabimi(g.response?.data?.message ?? 'Kyçja dështoi. Provoni përsëri.');
    } finally {
      setDergohet(false);
    }
  }

  return (
    <div className="kyqja">
      <section className="kyqja-paneli">
        <span className="marka-shenja" aria-hidden="true" />
        <div>
          <span className="kyqja-vendi">Kosova</span>
          <h1>eShëndeti</h1>
          <p>Për mjekët, pacientët dhe administratorët e institucioneve shëndetësore të Kosovës.</p>
        </div>
      </section>
      <main className="kyqja-forma">
        <h2>Kyçu</h2>
        <form className="formulari" onSubmit={dergo}>
          <label>
            Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label>
            Fjalëkalimi
            <input
              type="password"
              value={fjalekalimi}
              onChange={(e) => setFjalekalimi(e.target.value)}
              required
            />
          </label>
          {gabimi && (
            <p className="gabim" role="alert">
              {gabimi}
            </p>
          )}
          <button type="submit" disabled={dergohet}>
            {dergohet ? 'Duke u kyçur...' : 'Kyçu'}
          </button>
        </form>
                <p className="lidhja-kyqjes">
          Jeni pacient dhe nuk keni llogari? <Link to="/regjistrohu">Regjistrohuni</Link>
        </p>
      </main>
    </div>
  );
}