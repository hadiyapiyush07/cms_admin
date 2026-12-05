import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

const AdminSignIn = lazy(() => import('./pages/Admin/AdminSignIn'));
const AdminLayout = lazy(() => import('./pages/Admin/AdminLayout'));
const StudentManagement = lazy(() => import('./pages/Admin/StudentManagement'));
const ProfessorManagement = lazy(() => import('./pages/Admin/ProfessorManagement'));
const HandleGallery = lazy(() => import('./pages/Admin/HandleGallery'));
const AdminHome = lazy(() => import('./pages/Admin/AdminHome'));
const AdminManagement = lazy(() => import('./pages/Admin/AdminManagement'));
const Notification = lazy(() => import('./pages/Admin/NotificationManagement'));
const Subject = lazy(() => import('./pages/Admin/SubjectHandle'));
const Fees = lazy(() => import('./pages/Admin/AdminFees'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const VerifyOTP = lazy(() => import('./pages/VerifyOTP'));
const ChangePassword = lazy(() => import('./components/changepassword'));

const RouteFallback = () => (
  <div className="flex items-center justify-center min-h-[45vh]">
    <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
  </div>
);

function App() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/verify-otp" element={<VerifyOTP />} />

        {/* Public login at root */}
        <Route path="/" element={<AdminSignIn />} />

        {/* Protected admin area */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminHome />} />
          <Route path="change-password" element={<ChangePassword />} />
          <Route path="studentmanagement" element={<StudentManagement />} />
          <Route path="professormanagement" element={<ProfessorManagement />} />
          <Route path="adminmanagement" element={<AdminManagement />} />
          <Route path="handlegallery" element={<HandleGallery />} />
          <Route path="notification" element={<Notification />} />
          <Route path="subject" element={<Subject />} />
          <Route path="fees" element={<Fees />} />
        </Route>

        {/* Redirect unknown routes to login */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Suspense>
  );
}

export default App;
