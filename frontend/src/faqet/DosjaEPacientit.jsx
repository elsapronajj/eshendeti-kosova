import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ChevronDown, Plus, Siren, TriangleAlert } from 'lucide-react';
import { useAuth } from '../konteksti/auth';
import { dataShqip, mosha } from '../ndihmes/datat';
import { patch } from '../api/ApiKlienti';
import { FormulariIAlergjise, FormulariIDiagnozes, FormulariITerapise, FormulariIVizites } from './FormularetEDosjes';

const llojetEVizitave = { urgjence: 'Urgjencë', kontroll: 'Kontroll', shtrim: 'Shtrim' };
const ashpersite = { e_lehte: 'i lehtë', mesatare: 'mesatar', e_rende: 'i rëndë' };
const gjinite = { M: 'Mashkull', F: 'Femër' };

function dataESotme() {
  const sot = new Date();
  return sot.toISOString().substring(0, 10);
}

function eshteAktive(terapia) {
  if (terapia.data_e_perfundimit === null) {
    return true;
  }
  return terapia.data_e_perfundimit >= dataESotme();
}

function Vizita(props) {
  const vizita = props.vizita;
  const mjeku = vizita.mjeku;
  const institucioni = vizita.institucioni;

  let emriIMjekut = '';
  if (mjeku) {
    emriIMjekut = mjeku.titulli + ' ' + mjeku.emri + ' ' + mjeku.mbiemri + ', ' + mjeku.specializimi;
  }

  let emriIInstitucionit = 'Institucioni ' + vizita.institucion_id;
  if (institucioni) {
    emriIInstitucionit = institucioni.emri;
  }

  return (
    <li className="vizita">
      <button type="button" className="vizita-koka" aria-expanded={props.eHapur} onClick={props.ndrysho}>
        <span className="vizita-data">{dataShqip(vizita.data)}</span>
        <span className="vizita-titulli">
          {emriIInstitucionit}
          <span className={'lloji lloji-' + vizita.lloji}>{llojetEVizitave[vizita.lloji]}</span>
        </span>
        <span className="vizita-arsyeja">{vizita.arsyeja}</span>
        <span className="vizita-mjeku">{emriIMjekut}</span>
        <ChevronDown className="shigjeta" size={18} />
      </button>

      {props.eHapur ? <DetajetEVizites vizita={vizita} perditeso={props.perditeso} /> : null}
    </li>
  );
}

function DetajetEVizites(props) {
  const vizita = props.vizita;

  function diagnozaUShtua(diagnoza) {
    const vizitaERe = Object.assign({}, vizita);
    vizitaERe.diagnozat = vizita.diagnozat.concat([diagnoza]);
    props.perditeso(vizitaERe);
  }

  function terapiaUShtua(terapia) {
    const vizitaERe = Object.assign({}, vizita);
    vizitaERe.terapite = vizita.terapite.concat([terapia]);
    props.perditeso(vizitaERe);
  }

  async function mbyllDiagnozen(diagnozaId) {
    const eMbyllura = await patch('/diagnozat/' + diagnozaId + '/mbyll');
    const vizitaERe = Object.assign({}, vizita);
    vizitaERe.diagnozat = vizita.diagnozat.map(function (diagnoza) {
      if (diagnoza.id === diagnozaId) {
        return eMbyllura;
      }
      return diagnoza;
    });
    props.perditeso(vizitaERe);
  }

  return (
    <div className="vizita-detajet">
      <p>{vizita.pershkrimi}</p>
      <div className="detajet-grid">
        <div>
          <h3>Diagnozat</h3>
          {vizita.diagnozat.length === 0 ? <p className="bosh">Pa diagnozë.</p> : null}
          <ul>
            {vizita.diagnozat.map(function (diagnoza) {
              let klasa = 'etiketa';
              let teksti = 'E mbyllur';
              if (diagnoza.statusi === 'aktive') {
                klasa = 'etiketa etiketa-jashte';
                teksti = 'Aktive';
              }
              return (
                <li key={diagnoza.id}>
                  <span className="kodi">{diagnoza.kodi}</span> {diagnoza.pershkrimi}{' '}
                  <span className={klasa}>{teksti}</span>
                  {diagnoza.statusi === 'aktive' ? (
                    <button
                      type="button"
                      className="butoni-mbyll"
                      onClick={function () {
                        mbyllDiagnozen(diagnoza.id);
                      }}
                    >
                      Mbyll
                    </button>
                  ) : null}
                </li>
              );
            })}
          </ul>
          <FormulariIDiagnozes vizitaId={vizita.id} uRuajt={diagnozaUShtua} />
        </div>
        <div>
          <h3>Terapia</h3>
          {vizita.terapite.length === 0 ? <p className="bosh">Pa terapi.</p> : null}
          <ul>
            {vizita.terapite.map(function (terapia) {
              let afati = dataShqip(terapia.data_e_fillimit);
              if (terapia.data_e_perfundimit === null) {
                afati = afati + ', pa afat';
              } else {
                afati = afati + ' deri ' + dataShqip(terapia.data_e_perfundimit);
              }
              return (
                <li key={terapia.id}>
                  <strong>{terapia.medikamenti}</strong> {terapia.dozimi}
                  <span className="afati">{afati}</span>
                </li>
              );
            })}
          </ul>
             <FormulariITerapise vizitaId={vizita.id} uRuajt={terapiaUShtua} />
        </div>
      </div>
      <Link to={'/analizat?vizita=' + vizita.id} className="butoni-lidhje">
        Analizat e vizitës
      </Link>
    </div>
  );
}

export default function DosjaEPacientit(props) {
  const auth = useAuth();
  const dosja = props.dosja;
  const pacienti = dosja.pacienti;

  const [vizitat, setVizitat] = useState(dosja.vizitat);
  const [shfaqVizitenERe, setShfaqVizitenERe] = useState(false);
  const [alergjite, setAlergjite] = useState(dosja.alergjite);
  const [shfaqAlergjineERe, setShfaqAlergjineERe] = useState(false);

  let vizitaEHapurNeFillim = null;
  if (vizitat.length > 0) {
    vizitaEHapurNeFillim = vizitat[0].id;
  }
  const [eHapura, setEHapura] = useState(vizitaEHapurNeFillim);

  let diagnozaAktive = 0;
  let terapiAktuale = 0;
  for (const vizita of vizitat) {
    for (const diagnoza of vizita.diagnozat) {
      if (diagnoza.statusi === 'aktive') {
        diagnozaAktive = diagnozaAktive + 1;
      }
    }
    for (const terapia of vizita.terapite) {
      if (eshteAktive(terapia)) {
        terapiAktuale = terapiAktuale + 1;
      }
    }
  }

  let vizitaEFundit = 'Asnjë';
  if (vizitat.length > 0) {
    vizitaEFundit = dataShqip(vizitat[0].data);
  }

    function alergjiaUShtua(alergjia) {
    setAlergjite(alergjite.concat([alergjia]));
    setShfaqAlergjineERe(false);
  }

  function vizitaUShtua(vizita) {
    vizita.diagnozat = [];
    vizita.terapite = [];
    setVizitat([vizita].concat(vizitat));
    setEHapura(vizita.id);
    setShfaqVizitenERe(false);
  }

  function perditesoViziten(vizitaERe) {
    setVizitat(
      vizitat.map(function (vizita) {
        if (vizita.id === vizitaERe.id) {
          return vizitaERe;
        }
        return vizita;
      }),
    );
  }

  function ndryshoViziten(id) {
    if (eHapura === id) {
      setEHapura(null);
    } else {
      setEHapura(id);
    }
  }

  return (
    <>
      <button type="button" className="butoni-mbrapa" onClick={props.mbyll}>
        <ArrowLeft size={16} /> Kërko pacient tjetër
      </button>

      {dosja.eshteEmergjente ? (
        <p className="njoftim-emergjence">
          <Siren size={18} />
          Dosja u hap si emergjencë. Hapja u regjistrua dhe pacienti e sheh në regjistrin e qasjeve.
        </p>
      ) : null}

      <header className="dosja-koka">
        <h1>
          {pacienti.emri} {pacienti.mbiemri}
        </h1>
        <ul className="meta">
          <li>Nr. personal {pacienti.numri_personal}</li>
          <li>{mosha(pacienti.data_e_lindjes)} vjeç</li>
          <li>{gjinite[pacienti.gjinia]}</li>
          <li>Grupi i gjakut {pacienti.grupi_gjakut}</li>
          <li>Tel. {pacienti.telefoni}</li>
        </ul>
      </header>

      {alergjite.map(function (alergjia) {
        return (
          <p key={alergjia.id} className={'alergjia alergjia-' + alergjia.ashpersia}>
            <TriangleAlert size={18} />
            <span>
              <strong>Alergji: {alergjia.substanca}</strong> (reaksion {ashpersite[alergjia.ashpersia]}).
              Verifikoni para se ta përshkruani terapinë.
            </span>
          </p>
        );
      })}

      
      {shfaqAlergjineERe ? (
        <FormulariIAlergjise
          dosjeId={dosja.id}
          uRuajt={alergjiaUShtua}
          anulo={function () {
            setShfaqAlergjineERe(false);
          }}
        />
      ) : (
        <button
          type="button"
          className="butoni-vogel butoni-dyte"
          onClick={function () {
            setShfaqAlergjineERe(true);
          }}
        >
          <Plus size={16} />
          Shto alergji
        </button>
      )}

      <dl className="shiriti-numrave">
        <div>
          <dt>Diagnoza aktive</dt>
          <dd>{diagnozaAktive}</dd>
        </div>
        <div>
          <dt>Terapi aktuale</dt>
          <dd>{terapiAktuale}</dd>
        </div>
        <div>
          <dt>Vizita gjithsej</dt>
          <dd>{vizitat.length}</dd>
        </div>
        <div>
          <dt>Vizita e fundit</dt>
          <dd className="dd-data">{vizitaEFundit}</dd>
        </div>
      </dl>

      <section>
        <div className="seksioni-koka">
          <h2>Historiku i vizitave</h2>
          {!shfaqVizitenERe ? (
            <button
              type="button"
              className="butoni-vogel"
              onClick={function () {
                setShfaqVizitenERe(true);
              }}
            >
              <Plus size={16} />
              Shto vizitë
            </button>
          ) : null}
        </div>
        {shfaqVizitenERe ? (
          <FormulariIVizites
            dosjeId={dosja.id}
            mjekId={auth.perdoruesi.mjek_id}
            uRuajt={vizitaUShtua}
            anulo={function () {
              setShfaqVizitenERe(false);
            }}
          />
        ) : null}
        {vizitat.length === 0 ? (
          <p className="karta">Pacienti nuk ka asnjë vizitë të regjistruar.</p>
        ) : (
          <ol className="vija-kohore">
            {vizitat.map(function (vizita) {
              return (
                <Vizita
                  key={vizita.id}
                  vizita={vizita}
                  eHapur={eHapura === vizita.id}
                  perditeso={perditesoViziten}
                  ndrysho={function () {
                    ndryshoViziten(vizita.id);
                  }}
                />
              );
            })}
          </ol>
        )}
      </section>
    </>
  );
}