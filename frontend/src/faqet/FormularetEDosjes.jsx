import { useState } from 'react';
import { post } from '../api/ApiKlienti';

function mesazhiIGabimit(gabim) {
  if (gabim.response && gabim.response.data.mesazhi) {
    return gabim.response.data.mesazhi;
  }
  if (gabim.response && gabim.response.data.message) {
    return gabim.response.data.message;
  }
  return 'Ruajtja dështoi.';
}

export function FormulariIVizites(props) {
  const [institucionId, setInstitucionId] = useState('');
  const [lloji, setLloji] = useState('kontroll');
  const [arsyeja, setArsyeja] = useState('');
  const [pershkrimi, setPershkrimi] = useState('');
  const [gabimi, setGabimi] = useState('');

  async function ruaj(e) {
    e.preventDefault();
    setGabimi('');

    try {
      const vizita = await post('/dosjet/' + props.dosjeId + '/vizitat', {
        mjek_id: props.mjekId,
        institucion_id: institucionId,
        lloji: lloji,
        arsyeja: arsyeja,
        pershkrimi: pershkrimi,
      });
      props.uRuajt(vizita);
    } catch (gabim) {
      setGabimi(mesazhiIGabimit(gabim));
    }
  }

  return (
    <form className="karta formulari forma-ne-dosje" onSubmit={ruaj}>
      <label>
        ID e institucionit
        <input
          type="number"
          min="1"
          value={institucionId}
          onChange={function (e) {
            setInstitucionId(e.target.value);
          }}
          required
        />
      </label>
      <label>
        Lloji
        <select
          value={lloji}
          onChange={function (e) {
            setLloji(e.target.value);
          }}
        >
          <option value="kontroll">Kontroll</option>
          <option value="urgjence">Urgjencë</option>
          <option value="shtrim">Shtrim</option>
        </select>
      </label>
      <label className="fusha-e-gjere">
        Arsyeja
        <input
          value={arsyeja}
          onChange={function (e) {
            setArsyeja(e.target.value);
          }}
          required
        />
      </label>
      <label className="fusha-e-gjere">
        Përshkrimi
        <textarea
          rows="3"
          value={pershkrimi}
          onChange={function (e) {
            setPershkrimi(e.target.value);
          }}
          required
        />
      </label>
      {gabimi !== '' ? <p className="gabim">{gabimi}</p> : null}
      <div className="veprimet-rresht">
        <button type="submit">Ruaj vizitën</button>
        <button type="button" className="butoni-dyte" onClick={props.anulo}>
          Anulo
        </button>
      </div>
    </form>
  );
}

export function FormulariIDiagnozes(props) {
  const [kodi, setKodi] = useState('');
  const [pershkrimi, setPershkrimi] = useState('');
  const [gabimi, setGabimi] = useState('');

  async function ruaj(e) {
    e.preventDefault();
    setGabimi('');

    try {
      const diagnoza = await post('/vizitat/' + props.vizitaId + '/diagnozat', {
        kodi: kodi,
        pershkrimi: pershkrimi,
      });
      props.uRuajt(diagnoza);
      setKodi('');
      setPershkrimi('');
    } catch (gabim) {
      setGabimi(mesazhiIGabimit(gabim));
    }
  }

  return (
    <form className="forma-e-vogel" onSubmit={ruaj}>
      <input
        placeholder="Kodi, p.sh. I10"
        aria-label="Kodi i diagnozës"
        value={kodi}
        onChange={function (e) {
          setKodi(e.target.value);
        }}
        required
      />
      <input
        placeholder="Përshkrimi"
        aria-label="Përshkrimi i diagnozës"
        value={pershkrimi}
        onChange={function (e) {
          setPershkrimi(e.target.value);
        }}
        required
      />
      <button type="submit" className="butoni-vogel">
        Shto diagnozë
      </button>
      {gabimi !== '' ? <p className="gabim">{gabimi}</p> : null}
    </form>
  );
}