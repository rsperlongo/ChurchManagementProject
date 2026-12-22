import {
  CalendarDays,
  ChartNoAxesCombined,
  Church,
  CircleDollarSign,
  LayoutDashboard,
  LogOut,
  MailPlus,
  Menu,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../app/providers/useAuth';
import type { UserRole } from '../types/auth.types';

const navigation: {
  label: string;
  path: string;
  icon: typeof LayoutDashboard;
  roles: UserRole[];
}[] = [
  {
    label: 'Visão geral',
    path: '/',
    icon: LayoutDashboard,
    roles: ['ADMIN', 'USER'],
  },
  { label: 'Membros', path: '/membros', icon: Users, roles: ['ADMIN', 'USER'] },
  {
    label: 'Financeiro',
    path: '/financeiro',
    icon: CircleDollarSign,
    roles: ['ADMIN'],
  },
  { label: 'Eventos', path: '/eventos', icon: CalendarDays, roles: ['ADMIN'] },
  {
    label: 'Acessos',
    path: '/admin/usuarios',
    icon: MailPlus,
    roles: ['ADMIN'],
  },
  {
    label: 'Cargos eclesiásticos',
    path: '/admin/cargos-eclesiasticos',
    icon: ShieldCheck,
    roles: ['ADMIN'],
  },
  {
    label: 'Escalas',
    path: '/escalas',
    icon: ChartNoAxesCombined,
    roles: ['ADMIN'],
  },
];

export function AppLayout() {
  const { session, signOut, initializationError } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  if (!session) return null;
  const visibleNavigation = navigation.filter((item) =>
    item.roles.includes(session.user.role),
  );

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate('/login', { replace: true });
    } catch {
      navigate('/login', {
        replace: true,
        state: { signOutWarning: true },
      });
    }
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? 'sidebar--open' : ''}`}>
        <div className="brand">
          <div className="brand-mark">
            <Church size={22} />
          </div>
          <div>
            <strong>Comunidade</strong>
            <span>Gestão da igreja</span>
          </div>
          <button
            className="icon-button sidebar-close"
            onClick={() => setMenuOpen(false)}
            aria-label="Fechar menu"
          >
            <X size={19} />
          </button>
        </div>

        <div className="sidebar-label">MENU PRINCIPAL</div>
        <nav className="sidebar-nav" aria-label="Navegação principal">
          {visibleNavigation.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === '/'}
              className={({ isActive }) =>
                `nav-link ${isActive ? 'nav-link--active' : ''}`
              }
              onClick={() => setMenuOpen(false)}
            >
              <Icon size={19} strokeWidth={1.8} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="church-card">
            <span className="church-card-icon">
              <Church size={18} />
            </span>
            <div>
              <strong>Igreja Presbiteriana</strong>
              <span>Painel administrativo</span>
            </div>
          </div>
          <button
            className="logout-button"
            onClick={() => void handleSignOut()}
          >
            <LogOut size={18} />
            <span>Sair da conta</span>
          </button>
        </div>
      </aside>

      {menuOpen && (
        <button
          className="sidebar-overlay"
          aria-label="Fechar menu"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <main className="main-area">
        <header className="topbar">
          <button
            className="icon-button mobile-menu"
            onClick={() => setMenuOpen(true)}
            aria-label="Abrir menu"
          >
            <Menu size={21} />
          </button>
          <div className="breadcrumb">
            <span>Gestão</span>
            <span className="breadcrumb-divider">/</span>
            <strong>Painel</strong>
          </div>
          <div className="topbar-user">
            <div className="topbar-user-copy">
              <strong>{session.user.username}</strong>
              <span>
                {session.user.role === 'ADMIN' ? 'Administrador' : 'Usuário'}
              </span>
            </div>
            <div className="avatar">
              {session.user.username.slice(0, 1).toUpperCase()}
            </div>
          </div>
        </header>
        {initializationError && (
          <p className="inline-warning">{initializationError}</p>
        )}
        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
