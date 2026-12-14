import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../konteksti/auth';

export default function RrugaEMbrojtur({ rolet }) {
  const { perdoruesi, ngarkohet } = useAuth();

  if (ngarkohet) {
    return (
      <p className="permbajtja" role="status">
        Duke u ngarkuar...
      </p>
    );
  }

  if (!perdoruesi) {
    return <Navigate to="/login" replace />;
  }

  if (rolet && !rolet.includes(perdoruesi.roli)) {
    return (
      <p className="gabim" role="alert">
        Nuk keni leje për këtë faqe.
      </p>
    );
  }

  return <Outlet />;
}