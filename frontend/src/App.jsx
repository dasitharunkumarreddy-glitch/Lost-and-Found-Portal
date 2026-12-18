import { Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuth } from './hooks/useAuth';
import { ProtectedRoute, RoleRoute } from './routes/ProtectedRoute';
import AppLayout from './components/layout/AppLayout';
import LandingPage from './pages/public/LandingPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';
import StaffRegisterPage from './pages/public/StaffRegisterPage';
import NotFoundPage from './pages/public/NotFoundPage';
import DashboardPage from './pages/student/DashboardPage';
import ItemsPage from './pages/student/ItemsPage';
import MyReportsPage from './pages/student/MyReportsPage';
import ItemDetailPage from './pages/student/ItemDetailPage';
import ItemFormPage from './pages/student/ItemFormPage';
import SubmitClaimPage from './pages/student/SubmitClaimPage';
import MyClaimsPage from './pages/student/MyClaimsPage';
import ClaimDetailPage from './pages/student/ClaimDetailPage';
import ProfilePage from './pages/student/ProfilePage';
import StaffDashboardPage from './pages/staff/StaffDashboardPage';
import StaffClaimsPage from './pages/staff/StaffClaimsPage';
import StaffItemsPage from './pages/staff/StaffItemsPage';
import ArchivedItemsPage from './pages/staff/ArchivedItemsPage';

function DashboardRedirect() {
  const { user } = useAuth();
  return <Navigate to={user?.role === 'staff' ? '/staff' : '/student'} replace />;
}

export default function App() {
  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: { borderRadius: '12px', background: '#0f172a', color: '#fff', fontSize: '14px' },
          success: { iconTheme: { primary: '#22c55e', secondary: '#fff' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
        }}
      />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/staff-register" element={<StaffRegisterPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<DashboardRedirect />} />
            <Route element={<RoleRoute roles={['student']} />}>
              <Route path="/student" element={<DashboardPage />} />
            </Route>
            <Route path="/items" element={<ItemsPage />} />
            <Route path="/items/new" element={<ItemFormPage />} />
            <Route path="/my-reports" element={<MyReportsPage />} />
            <Route path="/items/:id/claim" element={<SubmitClaimPage />} />
            <Route path="/items/:id" element={<ItemDetailPage />} />
            <Route path="/items/:id/edit" element={<ItemFormPage edit />} />
            <Route path="/claims" element={<MyClaimsPage />} />
            <Route path="/claims/:id" element={<ClaimDetailPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route element={<RoleRoute roles={['staff']} />}>
              <Route path="/staff" element={<StaffDashboardPage />} />
              <Route path="/staff/claims" element={<StaffClaimsPage />} />
              <Route path="/staff/items" element={<StaffItemsPage />} />
              <Route path="/staff/archived" element={<ArchivedItemsPage />} />
            </Route>
          </Route>
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}
