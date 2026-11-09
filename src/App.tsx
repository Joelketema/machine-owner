import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { ProtectedRoute } from "@/components/guards/ProtectedRoute";
import { PublicRoute } from "@/components/guards/PublicRoute";

// Auth pages
import { LoginPage } from "@/pages/auth/LoginPage";
import { OtpPage } from "@/pages/auth/OtpPage";
import { RegisterPage } from "@/pages/auth/RegisterPage";
import { ConfirmMobilePage } from "@/pages/auth/ConfirmMobilePage";
import { HandoffPage } from "@/pages/auth/HandoffPage";

// Admin feature pages
import { DashboardPage } from "@/pages/DashboardPage";
import { MachinesPage } from "@/pages/MachinesPage";
import { RentalsPage } from "@/pages/RentalsPage";
import { AccountsPage } from "@/pages/AccountsPage";
import { SettingsPage } from "@/pages/SettingsPage";
import { QuotationsPage } from "@/pages/QuotationsPage";
import { NotFoundPage } from "@/pages/NotFoundPage";

// Classification pages
import { ClassificationsPage } from "@/pages/classification/ClassificationsPage";
import { SubClassificationsPage } from "@/pages/classification/SubClassificationsPage";
import { ManufacturersPage } from "@/pages/classification/ManufacturersPage";
import { MachineModelsPage } from "@/pages/classification/MachineModelsPage";

// Machine Detail Page
import { MachineDetailPage } from "@/pages/machines/MachineDetailPage";

// Accounts Detail Pages
import { OwnerDetailPage } from "@/pages/accounts/OwnerDetailPage";
import { RenterDetailPage } from "@/pages/accounts/RenterDetailPage";

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Auth Routes */}
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/login/otp" element={<OtpPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/confirm-mobile" element={<ConfirmMobilePage />} />
        </Route>

        {/* Direct SMS Link Confirmation Routes (accessible even if logged in) */}
        <Route path="/auth/handoff" element={<HandoffPage />} />
        <Route path="/smsConfirm/:mobile/:otp" element={<ConfirmMobilePage />} />
        <Route path="/smsConfirm/:mobile" element={<ConfirmMobilePage />} />
        <Route path="/confirm-mobile/:mobile/:otp" element={<ConfirmMobilePage />} />

        {/* Protected Admin Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AdminLayout />}>
            {/* Dashboard */}
            <Route path="/" element={<DashboardPage />} />

            {/* Machines Pages */}
            <Route path="/machines" element={<MachinesPage statusFilter="all" />} />
            <Route path="/machines/:id" element={<MachineDetailPage />} />
            <Route path="/machines/pending" element={<MachinesPage statusFilter="pending" />} />
            <Route path="/machines/approved" element={<MachinesPage statusFilter="approved" />} />
            <Route path="/machines/maintenance" element={<MachinesPage statusFilter="maintenance" />} />

            {/* Classifications & Models Submenu Pages */}
            <Route path="/classifications" element={<ClassificationsPage />} />
            <Route path="/classifications/sub" element={<SubClassificationsPage />} />
            <Route path="/classifications/manufacturers" element={<ManufacturersPage />} />
            <Route path="/classifications/models" element={<MachineModelsPage />} />

            {/* Rental Contracts Submenu Pages */}
            <Route path="/rentals" element={<RentalsPage statusFilter="all" />} />
            <Route path="/contracts" element={<RentalsPage statusFilter="all" />} />
            <Route path="/quotations" element={<QuotationsPage />} />
            <Route path="/rentals/pending" element={<RentalsPage statusFilter="pending" />} />
            <Route path="/rentals/active" element={<RentalsPage statusFilter="active" />} />
            <Route path="/rentals/completed" element={<RentalsPage statusFilter="completed" />} />
            <Route path="/rentals/cancelled" element={<RentalsPage statusFilter="cancelled" />} />

            {/* Accounts Submenu Pages */}
            <Route path="/accounts" element={<AccountsPage roleFilter="all" />} />
            <Route path="/accounts/owners" element={<AccountsPage roleFilter="owner" />} />
            <Route path="/accounts/owners/:id" element={<OwnerDetailPage />} />
            <Route path="/accounts/staff" element={<AccountsPage roleFilter="admin" />} />
            <Route path="/accounts/renters" element={<AccountsPage roleFilter="renter" />} />
            <Route path="/accounts/renters/:id" element={<RenterDetailPage />} />
            <Route path="/accounts/admins" element={<AccountsPage roleFilter="admin" />} />

            {/* Settings */}
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/profile" element={<SettingsPage />} />
          </Route>
        </Route>

        {/* Fallback 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
