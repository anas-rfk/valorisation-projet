import { BrowserRouter, Routes, Route } from "react-router-dom";

import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";
import VerifyCodePage from "../pages/auth/VerifyCodePage";

import AdminLayout from "../layouts/AdminLayout";
import AdminDashboard from "../pages/admin/AdminDashboard";
import PendingUsersPage from "../pages/admin/PendingUsersPage";
import UsersPage from "../pages/admin/UsersPage";
import AdminProfilePage from "../pages/admin/AdminProfilePage";
import AdminProjectsPage from "../pages/admin/AdminProjectsPage";
import AdminCertificatesPage from "../pages/admin/AdminCertificatesPage";
import HistoryPage from "../pages/admin/AdminHistoryPage";

import FormateurLayout from "../layouts/FormateurLayout";
import FormateurDashboard from "../pages/formateur/FormateurDashboard";
import FormateurProjectsPage from "../pages/formateur/FormateurProjectsPage";
import FormateurCertificatesPage from "../pages/formateur/FormateurCertificatesPage";
import FormateurProfilePage from "../pages/formateur/FormateurProfilePage";
import FormateurHistoryPage from "../pages/formateur/FormateurHistoryPage";
import FormateurEvaluatedProjectsPage from "../pages/formateur/FormateurEvaluatedProjectsPage";

import StagiaireLayout from "../layouts/StagiaireLayout";
import StagiaireDashboard from "../pages/stagiaire/StagiaireDashboard";
import StagiaireProjectsPage from "../pages/stagiaire/StagiaireProjectsPage";
import StagiaireProgressPage from "../pages/stagiaire/StagiaireProgressPage";
import StagiaireCertificatesPage from "../pages/stagiaire/StagiaireCertificatesPage";
import StagiaireProfilePage from "../pages/stagiaire/StagiaireProfilePage";
import ForgotPasswordPage from "../pages/auth/ForgotPasswordPage";
import VerifyResetCodePage from "../pages/auth/VerifyResetCodePage";  


function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/verify-code" element={<VerifyCodePage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/verify-reset-code" element={<VerifyResetCodePage />} />
        

        <Route path="/admin" element={<AdminLayout />}>
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="pending-users" element={<PendingUsersPage />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="profile" element={<AdminProfilePage />} />
          <Route path="projects" element={<AdminProjectsPage />} />
          <Route path="certificates" element={<AdminCertificatesPage />} />
          <Route path="/admin/history" element={<HistoryPage />} />
        </Route>

        <Route path="/formateur" element={<FormateurLayout />}>
          <Route path="dashboard" element={<FormateurDashboard />} />
          <Route path="projects" element={<FormateurProjectsPage />} />
          <Route path="certificates" element={<FormateurCertificatesPage />} />
          <Route path="profile" element={<FormateurProfilePage />} />
          <Route path="history" element={<FormateurHistoryPage />} />
          <Route path="/formateur/evaluated-projects" element={<FormateurEvaluatedProjectsPage />} />
        </Route>

       <Route path="/stagiaire" element={<StagiaireLayout />}>
        <Route path="dashboard" element={<StagiaireDashboard />} />
        <Route path="projects" element={<StagiaireProjectsPage />} />
        <Route path="progress" element={<StagiaireProgressPage />} />
        <Route path="certificates" element={<StagiaireCertificatesPage />} />
        <Route path="profile" element={<StagiaireProfilePage />} />
       </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default AppRouter;