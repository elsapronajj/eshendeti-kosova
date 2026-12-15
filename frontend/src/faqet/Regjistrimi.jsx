import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { post } from '../api/ApiKlienti';
import { useAuth } from '../konteksti/auth';

export default function Regjistrimi() {
  const auth = useAuth();
  const navigo = useNavigate();

  const [emri, setEmri] = useState('');
  const [numri, setNumri] = useState('');
  const [email, setEmail] = useState('');
  const [fjalekalimi, setFjalekalimi] = useState('');
  const [konfirmimi, setKonfirmimi] = useState('');
  const [gabimi, setGabimi] = useState('');

  if (!auth.ngarkohet && auth.perdoruesi) {
    return <Navigate to="/" replace />;
  }

  async function regjistrohu(e) {
    e.preventDefault();
    setGabimi('');

    if (fjalekalimi !== konfirmimi) {
      setGabimi('Fjalëkalimet nuk përputhen.');
      return;
    }

    try {
      await post('/register', {
        name: emri,
        numri_personal: numri,
        email: email,
        password: fjalekalimi,
        password_confirmation: konfirmimi,
      });
      await auth.kyqu(email, fjalekalimi);
      navigo('/', { replace: true });
    } catch (gabim) {
      if (gabim.response && gabim.response.data.mesazhi) {
        setGabimi(gabim.response.data.mesazhi);
      } else if (gabim.response && gabim.response.data.message) {
        setGabimi(gabim.response.data.message);
      } else {
        setGabimi('Regjistrimi dështoi.');
      }
    }
  }

  return (
    <div className="kyqja">
      <section className="kyqja-paneli">
        <span className="marka-shenja" aria-hidden="true" />
        <div>
          <span className="kyqja-vendi">Kosova</span>
          <h1>eShëndeti</h1>
          <p>Krijoni llogarinë me numrin personal, që të vendosni vetë cili institucion e sheh dosjen tuaj.</p>
        </div>
      </section>
      <main className="kyqja-forma">
        <h2>Regjistrohu si pacient</h2>
        <form className="formulari" onSubmit={regjistrohu}>
          <label>
            Emri dhe mbiemri
            <input
              value={emri}
              onChange={function (e) {
                setEmri(e.target.value);
              }}
              required
            />
          </label>
          <label>
            Numri personal
            <input
              inputMode="numeric"
              pattern="[0-9]{10}"
              maxLength={10}
              value={numri}
              onChange={function (e) {
                setNumri(e.target.value.replace(/[^0-9]/g, ''));
              }}
              required
            />
          </label>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={function (e) {
                setEmail(e.target.value);
              }}
              required
            />
          </label>
          <label>
            Fjalëkalimi (të paktën 8 shenja)
            <input
              type="password"
              minLength={8}
              value={fjalekalimi}
              onChange={function (e) {
                setFjalekalimi(e.target.value);
              }}
              required
            />
          </label>
          <label>
            Përsërite fjalëkalimin
            <input
              type="password"
              value={konfirmimi}
              onChange={function (e) {
                setKonfirmimi(e.target.value);
              }}
              required
            />
          </label>
          {gabimi !== '' ? (
            <p className="gabim" role="alert">
              {gabimi}
            </p>
          ) : null}
          <button type="submit">Regjistrohu</button>
        </form>
        <p className="lidhja-kyqjes">
          Keni llogari? <Link to="/login">Kyçuni</Link>
        </p>
      </main>
    </div>
  );
}