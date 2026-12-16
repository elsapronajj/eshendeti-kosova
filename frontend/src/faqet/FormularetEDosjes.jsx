import { useState } from 'react';
import { post } from '../api/ApiKlienti';
import { institucionet } from '../ndihmes/institucionet';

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
        Institucioni
        <select
          value={institucionId}
          onChange={function (e) {
            setInstitucionId(e.target.value);
          }}
          required
        >
          <option value="">Zgjidhni institucionin</option>
          {institucionet.map(function (institucioni) {
            return (
              <option key={institucioni.id} value={institucioni.id}>
                {institucioni.emri}
              </option>
            );
          })}
        </select>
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

export function FormulariITerapise(props) {
  const [medikamenti, setMedikamenti] = useState('');
  const [dozimi, setDozimi] = useState('');
  const [dataEFillimit, setDataEFillimit] = useState('');
  const [dataEPerfundimit, setDataEPerfundimit] = useState('');
  const [gabimi, setGabimi] = useState('');

  async function ruaj(e) {
    e.preventDefault();
    setGabimi('');

    let perfundimi = null;
    if (dataEPerfundimit !== '') {
      perfundimi = dataEPerfundimit;
    }

    try {
      const terapia = await post('/vizitat/' + props.vizitaId + '/terapite', {
        medikamenti: medikamenti,
        dozimi: dozimi,
        data_e_fillimit: dataEFillimit,
        data_e_perfundimit: perfundimi,
      });
      props.uRuajt(terapia);
      setMedikamenti('');
      setDozimi('');
      setDataEFillimit('');
      setDataEPerfundimit('');
    } catch (gabim) {
      setGabimi(mesazhiIGabimit(gabim));
    }
  }

  return (
    <form className="forma-e-vogel" onSubmit={ruaj}>
      <input
        placeholder="Medikamenti"
        aria-label="Medikamenti"
        value={medikamenti}
        onChange={function (e) {
          setMedikamenti(e.target.value);
        }}
        required
      />
      <input
        placeholder="Dozimi, p.sh. 5 mg në ditë"
        aria-label="Dozimi"
        value={dozimi}
        onChange={function (e) {
          setDozimi(e.target.value);
        }}
        required
      />
      <label>
        Nga
        <input
          type="date"
          value={dataEFillimit}
          onChange={function (e) {
            setDataEFillimit(e.target.value);
          }}
          required
        />
      </label>
      <label>
        Deri (opsionale)
        <input
          type="date"
          value={dataEPerfundimit}
          onChange={function (e) {
            setDataEPerfundimit(e.target.value);
          }}
        />
      </label>
      <button type="submit" className="butoni-vogel">
        Shto terapi
      </button>
      {gabimi !== '' ? <p className="gabim">{gabimi}</p> : null}
    </form>
  );
}

export function FormulariIAlergjise(props) {
  const [substanca, setSubstanca] = useState('');
  const [ashpersia, setAshpersia] = useState('mesatare');
  const [gabimi, setGabimi] = useState('');

  async function ruaj(e) {
    e.preventDefault();
    setGabimi('');

    try {
      const alergjia = await post('/dosjet/' + props.dosjeId + '/alergjite', {
        substanca: substanca,
        ashpersia: ashpersia,
      });
      props.uRuajt(alergjia);
    } catch (gabim) {
      setGabimi(mesazhiIGabimit(gabim));
    }
  }

  return (
    <form className="karta formulari forma-ne-dosje" onSubmit={ruaj}>
      <label>
        Substanca
        <input
          value={substanca}
          onChange={function (e) {
            setSubstanca(e.target.value);
          }}
          required
        />
      </label>
      <label>
        Ashpërsia e reaksionit
        <select
          value={ashpersia}
          onChange={function (e) {
            setAshpersia(e.target.value);
          }}
        >
          <option value="e_lehte">E lehtë</option>
          <option value="mesatare">Mesatare</option>
          <option value="e_rende">E rëndë</option>
        </select>
      </label>
      {gabimi !== '' ? <p className="gabim">{gabimi}</p> : null}
      <div className="veprimet-rresht">
        <button type="submit">Ruaj alergjinë</button>
        <button type="button" className="butoni-dyte" onClick={props.anulo}>
          Anulo
        </button>
      </div>
    </form>
  );
}