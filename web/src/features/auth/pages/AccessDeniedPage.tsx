import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';

export function AccessDeniedPage() {
  return (
    <main className="access-denied">
      <div className="access-denied-icon">
        <ShieldAlert size={30} />
      </div>
      <span className="eyebrow">ACESSO RESTRITO</span>
      <h1>Esta área não está disponível para sua conta.</h1>
      <p>Seu perfil não tem autorização para visualizar esta página.</p>
      <Link to="/" className="button button--primary">
        <ArrowLeft size={17} /> Voltar ao painel
      </Link>
    </main>
  );
}
