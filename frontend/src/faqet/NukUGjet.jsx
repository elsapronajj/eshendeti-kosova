import {Link} from 'react-router-dom';

export default function NukUGjet() {
    return(
        <div className="karta">
            <h1>Faqja nuk u gjet</h1>
            <p>Adresa që keni shkruar nuk ekziston.</p>
            <Link to="/">Kthehu në ballinë</Link>
        </div>
    );
}