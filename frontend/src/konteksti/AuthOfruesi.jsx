import { useEffect, useState } from 'react';
import { post, vendosToken, fshiToken } from '../api/ApiKlienti';
import { AuthKonteksti } from './auth';

// Refresh token-i nderrohet pas cdo perdorimi, prandaj kerkesa per
// rikthimin e sesionit dergohet vetem nje here (edhe ne StrictMode).
let rikthimiISesionit = null;

function rikthejeSesionin() {
  rikthimiISesionit = rikthimiISesionit ?? post('/refresh-token');
  return rikthimiISesionit;
}

export function AuthOfruesi({ children }) {
  const [perdoruesi, setPerdoruesi] = useState(null);
  const [ngarkohet, setNgarkohet] = useState(true);

  useEffect(() => {
    rikthejeSesionin()
      .then((pergjigjja) => {
        vendosToken(pergjigjja.access_token);
        setPerdoruesi(pergjigjja.perdoruesi);
      })
      .catch(() => setPerdoruesi(null))
      .finally(() => setNgarkohet(false));
  }, []);

  async function kyqu(email, fjalekalimi) {
    const pergjigjja = await post('/login', { email, password: fjalekalimi });
    vendosToken(pergjigjja.access_token);
    setPerdoruesi(pergjigjja.perdoruesi);
    return pergjigjja.perdoruesi;
  }

  async function dil() {
    try {
      await post('/logout');
    } finally {
      fshiToken();
      rikthimiISesionit = null;
      setPerdoruesi(null);
    }
  }

  return (
    <AuthKonteksti.Provider value={{ perdoruesi, ngarkohet, kyqu, dil }}>{children}</AuthKonteksti.Provider>
  );
}