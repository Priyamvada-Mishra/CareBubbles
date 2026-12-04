import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { CBToastProvider } from './components/ui/CBToast';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import ErrorBoundary from './components/auth/ErrorBoundary';
import { CBPageSpinner } from './components/ui/CBSpinner';

// Auth pages
import Login          from './pages/auth/Login';
import Register       from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword  from './pages/auth/ResetPassword';

// Layouts
import AdminLayout    from './components/layout/AdminLayout';
import PatientLayout  from './components/layout/PatientLayout';
import DoctorLayout   from './components/layout/DoctorLayout';

// Admin (existing pages)
import Dashboard      from './pages/Dashboard';
import Patients       from './pages/Patients';
import PatientProfile from './pages/PatientProfile';
import Doctors        from './pages/Doctors';
import Departments    from './pages/Departments';
import Appointments   from './pages/Appointments';
import Admissions     from './pages/Admissions';
import Rooms          from './pages/Rooms';
import Diagnoses      from './pages/Diagnoses';
import Medicines      from './pages/Medicines';
import Prescriptions  from './pages/Prescriptions';
import Laboratory     from './pages/Laboratory';
import Payments       from './pages/Payments';
import DBMSQueryResults from './pages/DBMSQueryResults';
import Settings       from './pages/Settings';

// Patient portal
import PatientDashboard  from './pages/patient/PatientDashboard';
import PatientAppointments from './pages/patient/PatientAppointments';
import BookAppointment   from './pages/patient/BookAppointment';
import PatientHistory    from './pages/patient/PatientHistory';
import PatientPrescriptions from './pages/patient/PatientPrescriptions';
import PatientLab        from './pages/patient/PatientLab';
import PatientPayments   from './pages/patient/PatientPayments';
import PatientProfilePage from './pages/patient/PatientProfile';

// Doctor portal
import DoctorDashboard    from './pages/doctor/DoctorDashboard';
import DoctorAppointments from './pages/doctor/DoctorAppointments';
import DoctorPatients     from './pages/doctor/DoctorPatients';
import DoctorDiagnoses    from './pages/doctor/DoctorDiagnoses';
import DoctorPrescriptions from './pages/doctor/DoctorPrescriptions';
import DoctorLaboratory   from './pages/doctor/DoctorLaboratory';
import DoctorProfile      from './pages/doctor/DoctorProfile';

function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <CBPageSpinner />;
  if (!user) return <Navigate to="/login" replace />;
  const redirects = { patient: '/patient/dashboard', doctor: '/doctor/dashboard', admin: '/admin/dashboard' };
  return <Navigate to={redirects[user.role] || '/login'} replace />;
}

function LoginRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <CBPageSpinner />;
  if (user) {
    const redirects = { patient: '/patient/dashboard', doctor: '/doctor/dashboard', admin: '/admin/dashboard' };
    return <Navigate to={redirects[user.role] || '/admin/dashboard'} replace />;
  }
  return <Login />;
}

export default function App() {
  return (
    <ErrorBoundary>
    <BrowserRouter>
      <AuthProvider>
        <CBToastProvider>
          <Routes>

            {/* ── Public auth routes ── */}
            <Route path="/login"           element={<LoginRedirect />} />
            <Route path="/register"        element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password"  element={<ResetPassword />} />

            {/* ── Root redirect ── */}
            <Route path="/" element={<RootRedirect />} />

            {/* ── Admin routes ── */}
            <Route path="/admin" element={
              <ProtectedRoute allowedRoles={['admin']}><AdminLayout /></ProtectedRoute>
            }>
              <Route path="dashboard"    element={<Dashboard />} />
              <Route path="patients"     element={<Patients />} />
              <Route path="patients/:id" element={<PatientProfile />} />
              <Route path="doctors"      element={<Doctors />} />
              <Route path="departments"  element={<Departments />} />
              <Route path="appointments" element={<Appointments />} />
              <Route path="admissions"   element={<Admissions />} />
              <Route path="rooms"        element={<Rooms />} />
              <Route path="diagnoses"    element={<Diagnoses />} />
              <Route path="medicines"    element={<Medicines />} />
              <Route path="prescriptions" element={<Prescriptions />} />
              <Route path="laboratory"   element={<Laboratory />} />
              <Route path="payments"     element={<Payments />} />
              <Route path="dbms-queries" element={<DBMSQueryResults />} />
              <Route path="settings"     element={<Settings />} />
            </Route>

            {/* Legacy routes → redirect to admin equivalents (for logged-in admins) */}
            <Route path="/patients/:id" element={<Navigate to="/admin/dashboard" replace />} />

            {/* ── Patient routes ── */}
            <Route path="/patient" element={
              <ProtectedRoute allowedRoles={['patient']}><PatientLayout /></ProtectedRoute>
            }>
              <Route path="dashboard"     element={<PatientDashboard />} />
              <Route path="appointments"  element={<PatientAppointments />} />
              <Route path="book"          element={<BookAppointment />} />
              <Route path="history"      element={<PatientHistory />} />
              <Route path="prescriptions" element={<PatientPrescriptions />} />
              <Route path="lab"           element={<PatientLab />} />
              <Route path="admissions"    element={<PatientHistory />} />
              <Route path="payments"      element={<PatientPayments />} />
              <Route path="profile"      element={<PatientProfilePage />} />
            </Route>

            {/* ── Doctor routes ── */}
            <Route path="/doctor" element={
              <ProtectedRoute allowedRoles={['doctor']}><DoctorLayout /></ProtectedRoute>
            }>
              <Route path="dashboard"     element={<DoctorDashboard />} />
              <Route path="appointments"  element={<DoctorAppointments />} />
              <Route path="patients"      element={<DoctorPatients />} />
              <Route path="diagnoses"     element={<DoctorDiagnoses />} />
              <Route path="prescriptions" element={<DoctorPrescriptions />} />
              <Route path="laboratory"    element={<DoctorLaboratory />} />
              <Route path="profile"       element={<DoctorProfile />} />
            </Route>

          </Routes>
        </CBToastProvider>
      </AuthProvider>
    </BrowserRouter>
    </ErrorBoundary>
  );
}
