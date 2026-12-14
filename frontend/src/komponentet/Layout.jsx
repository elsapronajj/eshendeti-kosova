import {NavLink, Outlet} from 'react-router-dom';
import {House} from 'lucide-react';

function Lidhja({to, ikona: Ikona, children, end}){
    return(
        <NavLink to={to} end={end}>
            <Ikona size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>{children}</span>
        </NavLink>       
    );
}

export default function Layout (){
    return(
        <div className="kuadri">
            <aside className="anesore">
                <div className ="marka">
                    <span className="marka-shenja" aria-hidden="true"/>
                    <span className="marka-emri">eShëndeti</span>
                    <span className="marka-vendi">Kosova</span>
                </div>
                <nav className ="menyja" aria-label="Menyja kryesore">
                    <Lidhja to="/" ikona={House} end>
                    Ballina
                    </Lidhja>
                </nav>
            </aside>
            <main className="permbajtja">
                <Outlet />
            </main>
        </div>
    )
}