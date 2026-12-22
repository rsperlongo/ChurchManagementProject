import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './router/ProtectedRoute';
import { AppLayout } from '../shared/ui/AppLayout';
import { AccessDeniedPage } from '../features/auth/pages/AccessDeniedPage';
import { LoginPage } from '../features/auth/pages/LoginPage';
import { LoadingScreen } from '../shared/ui/LoadingScreen';

const AcceptInvitationPage = lazy(() =>
  import('../features/auth/pages/AcceptInvitationPage').then((module) => ({
    default: module.AcceptInvitationPage,
  })),
);
const AdminUserInvitationsPage = lazy(() =>
  import('../features/auth/pages/AdminUserInvitationsPage').then((module) => ({
    default: module.AdminUserInvitationsPage,
  })),
);
const DashboardPage = lazy(() =>
  import('../features/analytics/pages/DashboardPage').then((module) => ({
    default: module.DashboardPage,
  })),
);
const MembersPage = lazy(() =>
  import('../features/membership/pages/MembersPage').then((module) => ({
    default: module.MembersPage,
  })),
);
const EcclesiasticalRolesPage = lazy(() =>
  import('../features/governance/pages/EcclesiasticalRolesPage').then(
    (module) => ({ default: module.EcclesiasticalRolesPage }),
  ),
);
const MemberRegistrationPage = lazy(() =>
  import('../features/membership/pages/MemberRegistrationPage').then(
    (module) => ({ default: module.MemberRegistrationPage }),
  ),
);
const FinancePage = lazy(() =>
  import('../features/finance/pages/FinancePage').then((module) => ({
    default: module.FinancePage,
  })),
);
const EventsPage = lazy(() =>
  import('../features/events/pages/EventsPage').then((module) => ({
    default: module.EventsPage,
  })),
);
const EventRegistrationPage = lazy(() =>
  import('../features/events/pages/EventRegistrationPage').then((module) => ({
    default: module.EventRegistrationPage,
  })),
);
const SchedulesPage = lazy(() =>
  import('../features/scheduling/pages/SchedulesPage').then((module) => ({
    default: module.SchedulesPage,
  })),
);

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/aceitar-convite"
        element={
          <Suspense fallback={<LoadingScreen />}>
            <AcceptInvitationPage />
          </Suspense>
        }
      />
      <Route path="/acesso-negado" element={<AccessDeniedPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route
            path="admin/usuarios"
            element={
              <Suspense fallback={<LoadingScreen />}>
                <AdminUserInvitationsPage />
              </Suspense>
            }
          />
          <Route
            index
            element={
              <Suspense fallback={<LoadingScreen />}>
                <DashboardPage />
              </Suspense>
            }
          />
          <Route
            path="membros"
            element={
              <Suspense fallback={<LoadingScreen />}>
                <MembersPage />
              </Suspense>
            }
          />
          <Route
            path="membros/novo"
            element={
              <Suspense fallback={<LoadingScreen />}>
                <MemberRegistrationPage />
              </Suspense>
            }
          />
          <Route
            path="membros/:id/editar"
            element={
              <Suspense fallback={<LoadingScreen />}>
                <MemberRegistrationPage />
              </Suspense>
            }
          />
          <Route
            path="admin/cargos-eclesiasticos"
            element={
              <Suspense fallback={<LoadingScreen />}>
                <EcclesiasticalRolesPage />
              </Suspense>
            }
          />
          <Route
            path="financeiro"
            element={
              <Suspense fallback={<LoadingScreen />}>
                <FinancePage />
              </Suspense>
            }
          />
          <Route
            path="eventos"
            element={
              <Suspense fallback={<LoadingScreen />}>
                <EventsPage />
              </Suspense>
            }
          />
          <Route
            path="eventos/novo"
            element={
              <Suspense fallback={<LoadingScreen />}>
                <EventRegistrationPage />
              </Suspense>
            }
          />
          <Route
            path="eventos/:id/editar"
            element={
              <Suspense fallback={<LoadingScreen />}>
                <EventRegistrationPage />
              </Suspense>
            }
          />
          <Route
            path="escalas"
            element={
              <Suspense fallback={<LoadingScreen />}>
                <SchedulesPage />
              </Suspense>
            }
          />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
