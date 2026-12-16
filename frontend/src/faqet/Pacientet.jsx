import { useState } from 'react';
import { ShieldAlert, Siren } from 'lucide-react';
import { get, post } from '../api/ApiKlienti';
import { useAuth } from '../konteksti/auth';
import { mosha } from '../ndihmes/datat';
import DosjaEPacientit from './DosjaEPacientit';

const gjinite = { M: 'Mashkull', F: 'Femër' };

export default function Pacientet() {
  const auth = useAuth();
  const perdoruesi = auth.perdoruesi;

  const [numri, setNumri] = useState('');
  const [pacienti, setPacienti] = useState(null);
  const [arsyeja, setArsyeja] = useState('');
  const [dosja, setDosja] = useState(null);
  const [eBllokuar, setEBllokuar] = useState(false);
  const [paDosje, setPaDosje] = useState(false);
  const [gabimi, setGabimi] = useState('');

  function ndryshoNumrin(e) {
    const vetemShifra = e.target.value.replace(/[^0-9]/g, '');
    setNumri(vetemShifra);
  }

  async function kerko(e) {
    e.preventDefault();
    setGabimi('');
    setPacienti(null);
    setDosja(null);
    setEBllokuar(false);
    setPaDosje(false);

    try {
      const pergjigjja = await get('/pacientet/' + numri);
      setPacienti(pergjigjja);
    } catch (gabim) {
      if (gabim.response && gabim.response.status === 404) {
        setGabimi('Nuk ka pacient me këtë numër personal.');
      } else {
        setGabimi('Kërkimi dështoi.');
      }
    }
  }

  async function hapDosjen(emergjence) {
    setGabimi('');

    let vleraEEmergjences = 0;
    if (emergjence) {
      vleraEEmergjences = 1;
    }

    try {
      const pergjigjja = await get('/pacientet/' + numri + '/dosja', {
        mjek_id: perdoruesi.mjek_id,
        arsyeja: arsyeja,
        emergjence: vleraEEmergjences,
      });
      pergjigjja.eshteEmergjente = emergjence;
      setDosja(pergjigjja);
      setEBllokuar(false);
    } catch (gabim) {
      if (gabim.response && gabim.response.status === 403) {
        setEBllokuar(true);
     } else if (gabim.response && gabim.response.data.mesazhi === 'Pacienti nuk ka dosje.') {
        setPaDosje(true);
      } else if (gabim.response && gabim.response.data.mesazhi) {
        setGabimi(gabim.response.data.mesazhi);
      } else {
        setGabimi('Dosja nuk u hap.');
      }
    }
  }


    async function krijoDosjen() {
    setGabimi('');

    try {
      await post('/pacientet/' + numri + '/dosja');
      setPaDosje(false);
      hapDosjen(false);
    } catch (gabim) {
      if (gabim.response && gabim.response.data.mesazhi) {
        setGabimi(gabim.response.data.mesazhi);
      } else {
        setGabimi('Dosja nuk u krijua.');
      }
    }
  }

  function dergoArsyen(e) {
    e.preventDefault();
    hapDosjen(false);
  }

  function mbyllDosjen() {
    setDosja(null);
  }

  if (dosja !== null) {
    return <DosjaEPacientit dosja={dosja} mbyll={mbyllDosjen} />;
  }

  return (
    <>
      <h1>Kërko pacientin</h1>
      <p className="nentitulli">
        Dosja hapet me numrin personal dhe arsyen e hapjes, që ruhet në regjistrin e qasjeve.
      </p>

      <form className="kerkimi" onSubmit={kerko}>
        <label className="vetem-lexues" htmlFor="numri">
          Numri personal
        </label>
        <input
          id="numri"
          inputMode="numeric"
          pattern="[0-9]{10}"
          maxLength={10}
          placeholder="Numri personal, 10 shifra"
          value={numri}
          onChange={ndryshoNumrin}
          required
        />
        <button type="submit">Kërko</button>
      </form>

      {gabimi !== '' ? <p className="gabim">{gabimi}</p> : null}

      {pacienti !== null && !eBllokuar && !paDosje ? (
        <section className="karta pacienti-gjetur">
          <div>
            <h2>
              {pacienti.emri} {pacienti.mbiemri}
            </h2>
            <ul className="meta">
              <li>Nr. personal {pacienti.numri_personal}</li>
              <li>{mosha(pacienti.data_e_lindjes)} vjeç</li>
              <li>{gjinite[pacienti.gjinia]}</li>
              <li>Grupi i gjakut {pacienti.grupi_gjakut}</li>
            </ul>
          </div>
          <form className="formulari" onSubmit={dergoArsyen}>
            <label>
              Arsyeja e hapjes
              <input
                value={arsyeja}
                onChange={function (e) {
                  setArsyeja(e.target.value);
                }}
                placeholder="p.sh. Kontroll i rregullt"
                required
              />
            </label>
            <button type="submit">Hap dosjen</button>
          </form>
        </section>
      ) : null}
       {paDosje ? (
        <section className="karta">
          <h2>Pacienti nuk ka dosje</h2>
          <p>
            {pacienti.emri} {pacienti.mbiemri} ende nuk ka dosje shëndetësore. Krijojeni dosjen që të mund t'i shtoni
            vizita dhe alergji.
          </p>
          <button type="button" onClick={krijoDosjen}>
            Krijo dosjen
          </button>
        </section>
      ) : null}
      
      {eBllokuar ? (
        <section className="karta bllokuar">
          <ShieldAlert size={28} />
          <h2>Nuk keni qasje në këtë dosje</h2>
          <p>
            {pacienti.emri} {pacienti.mbiemri} nuk e ka autorizuar institucionin tuaj. Në rast emergjence mund
            ta hapni dosjen pa autorizim; hapja shënohet si emergjencë dhe pacienti e sheh në regjistrin e
            qasjeve.
          </p>
          <p className="shenim">Arsyeja: {arsyeja}</p>
          <div className="veprimet-rresht">
            <button
              type="button"
              className="butoni-emergjence"
              onClick={function () {
                hapDosjen(true);
              }}
            >
              <Siren size={18} />
              Hap si emergjencë
            </button>
            <button
              type="button"
              className="butoni-dyte"
              onClick={function () {
                setEBllokuar(false);
              }}
            >
              Kthehu
            </button>
          </div>
        </section>
      ) : null}
    </>
  );
}