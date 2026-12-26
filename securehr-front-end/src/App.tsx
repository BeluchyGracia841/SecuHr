import { Route, BrowserRouter as Router, Routes } from "react-router-dom";
import HRDashboard from "./page/hrdashboard-page";
import SiegeSocialPage from "./page/siege-social-page";
import BranchesPage from "./branches/page";
import NewBranchPage from "./branches/new/page";
import EditBranchPage from "./branches/edit/[id]/page";
import VerifyCodePage from "./page/verify-code-page";
import RecoveryPage from "./page/recovery-page";
import NewUserPage from "./page/add-users";
import UserListPage from "./settings/users/list/page";
import InviteUserPage from "./settings/users/invite/page";
import ModifyUserPage from "./settings/users/modify/[id]/page";
import LoginPage from "./auth/login/page";
import ProtectedRoute from "./auth/protected-route";
import DepartmentListPage from "./settings/departments/list/page";
import NewDepartmentPage from "./settings/departments/new/page";
import ModifyDepartmentPage from "./settings/departments/modify/[id]/page";
import FunctionListPage from "./settings/functions/list/page";
import NewFunctionPage from "./settings/functions/new/page";
import ModifyFunctionPage from "./settings/functions/modify/[id]/page";
import ScheduleListPage from "./settings/schedules/list/page";
import NewSchedulePage from "./settings/schedules/new/page";
import ModifySchedulePage from "./settings/schedules/modify/[id]/page";
import BenefitsListPage from "./settings/benefits/list/page";
import NewBenefitPage from "./settings/benefits/new/page";
import ModifyBenefitPage from "./settings/benefits/modify/[id]/page";
import LoansListPage from "./settings/loans/list/page";
import NewLoanPage from "./settings/loans/new/page";
import ModifyLoanPage from "./settings/loans/modify/[id]/page";
import DeductionsListPage from "./settings/deductions/list/page";
import NewDeductionPage from "./settings/deductions/new/page";
import ModifyDeductionPage from "./settings/deductions/modify/[id]/page";
import SanctionsListPage from "./settings/sanctions/list/page";
import ModifySanctionPage from "./settings/sanctions/modify/[id]/page";
import NewSanctionPage from "./settings/sanctions/new/page";
import LeavesListPage from "./settings/leaves/list/page";
import NewLeavePage from "./settings/leaves/new/page";
import ModifyLeavePage from "./settings/leaves/modify/[id]/page";
import WorkstationListPage from "./settings/workstations/list/page";
import NewWorkstationPage from "./settings/workstations/new/page";
import NewWorkstationAddressPage from "./settings/workstations/new/address/page";
import ModifyWorkstationPage from "./settings/workstations/modify/[id]/page";
import ModifyWorkstationAddressPage from "./settings/workstations/modify/[id]/adddress/page";
import ApplicantListPage from "./hr/applicants/list/page";
import NewApplicantPage from "./hr/applicants/new/page";
import MainLayout from "./layouts/main-layout";
import ErrorPage from "./page/error-page";
import { useState } from "react";
import ModifyApplicantPage from "./hr/applicants/[id]/page";
import EmployeeListPage from "./hr/employees/list/page";
import NewEmployeePage from "./hr/employees/new/page";
import ModifyEmployeePage from "./hr/employees/modify/[id]/page";
import ReferenceListPage from "./hr/references/list/page";
import NewReferencePage from "./hr/references/new/page";
import ReferenceDetailPage from "./hr/references/[id]/page";
import ModifyReferencePage from "./hr/references/modify/[id]/page";
import DoctorListPage from "./hr/medecins/list/page";
import NewDoctorPage from "./hr/medecins/new/page";
import ModifyDoctorPage from "./hr/medecins/modify/[id]/page";
import DoctorDetailPage from "./hr/medecins/[id]/page";
import PayrollListPage from "./hr/payroll/list/page";
import PayrollDetailPage from "./hr/payroll/[id]/page";
import PayrollEditPage from "./hr/payroll/modify/[id]/page";
import PayrollNewPage from "./hr/payroll/new/page";
import PayrollActivationPage from "./hr/payroll/activation/page";
import PayrollPrintPage from "./hr/payroll/print/[id]/page";
import EmployeePayrollSlipPrintPage from "./hr/payroll/print/[id]/[empCode]/page";
import InventoryPage from "./inventory/page";
import WeaponListPage from "./inventory/weapons/list/page";
import WeaponNewPage from "./inventory/weapons/new/page";
import WeaponEditPage from "./inventory/weapons/[id]/page";
import AmmunitionListPage from "./inventory/ammunition/list/page";
import AmmunitionNewPage from "./inventory/ammunition/new/page";
import AmmunitionEditPage from "./inventory/ammunition/[id]/page";
import EquipmentListPage from "./inventory/equipment/list/page";
import EquipmentNewPage from "./inventory/equipment/new/page";
import EquipmentEditPage from "./inventory/equipment/[id]/page";
import VehicleListPage from "./inventory/vehicles/list/page";
import VehicleNewPage from "./inventory/vehicles/new/page";
import VehicleEditPage from "./inventory/vehicles/[id]/page";
import StockInListPage from "./inventory/stock-in/list/page";
import StockInNewPage from "./inventory/stock-in/new/page";
import StockAssignedListPage from "./inventory/stock-assigned/list/page";
import StockAssignedNewPage from "./inventory/stock-assigned/new/page";
import StockOutListPage from "./inventory/stock-out/list/page";
import StockOutNewPage from "./inventory/stock-out/new/page";
import StockOutDetailsPage from "./inventory/stock-out/[id]/page";
import StatusSummaryListPage from "./inventory/status-sum/list/page";
import StatusSummaryDetailsPage from "./inventory/status-sum/[id]/page";
import InventoryNewPage from "./inventory/new/page";
import InventoryListPage from "./inventory/list/page";
import InventoryReportPage from "./inventory/report/page";
import SystemSettingsListPage from "./settings/system-settings/list/page";
import SystemConfigPage from "./settings/system-settings/system-config/page";
import APIKeysPage from "./settings/system-settings/api-keys/page";
import BackupRestorePage from "./settings/system-settings/backup-restore/page";
import AuditLogsPage from "./settings/system-settings/audit-logs/page";
import MaintenancePage from "./settings/system-settings/maintenance/page";
import SystemHealthPage from "./settings/system-settings/health/page";
import SystemLogPage from "./logs/system/page";
import AccessLogPage from "./logs/access/page";
import MessagesPage from "./communication/messages/page";
import AnnouncementsPage from "./communication/announcements/page";
import RegisterPage from "./auth/register/page";
import WorktimePage from "./hr/worktime/page";
import WeekSchedulePage from "./hr/schedules/page";
import DocumentationPage from "./documentation/page";
import ImportPage from "./settings/system-settings/import/page";
import { ResourcePage } from "@/components/resource-page";
import * as registers from "./hr/registers";
import { assignmentLogs, statusLogs } from "./inventory/registers";
import { overtimes } from "./settings/overtimes";
import type { UserRole } from "@/lib/access-control";

function App() {
  // Fallback only: MainLayout takes the real role from the signed-in user's
  // token. "lecteur" is the least privileged role, so a missing or unknown one
  // closes the interface down rather than opening it up.
  const [userRole] = useState<UserRole>("lecteur");

  return (
    <Router>
      <Routes>
        {/* Auth */}
        <Route path="/auth/login" element={<LoginPage />} />
        <Route path="/auth/register" element={<RegisterPage />} />
        <Route path="/auth/verify-code" element={<VerifyCodePage />} />
        <Route path="/auth/recovery" element={<RecoveryPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout userRole={userRole} />}>
            {/* HR - Applicants */}
            <Route path="/hr/applicants/list" element={<ApplicantListPage />} />
            <Route path="/hr/applicants/new" element={<NewApplicantPage />} />
            <Route
              path="/hr/applicants/:id"
              element={<ModifyApplicantPage />}
            />

            {/* HR - Employees */}
            <Route path="/hr/employees/list" element={<EmployeeListPage />} />
            <Route path="/hr/employees/new" element={<NewEmployeePage />} />
            <Route
              path="/hr/employees/modify/:id"
              element={<ModifyEmployeePage />}
            />

            {/* HR - References */}
            <Route path="/hr/references/list" element={<ReferenceListPage />} />
            <Route path="/hr/references/new" element={<NewReferencePage />} />
            <Route
              path="/hr/references/modify/:id"
              element={<ModifyReferencePage />}
            />
            <Route
              path="/hr/references/:id"
              element={<ReferenceDetailPage />}
            />

            {/* HR - Médecins */}
            <Route path="/hr/medecins/list" element={<DoctorListPage />} />
            <Route path="/hr/medecins/new" element={<NewDoctorPage />} />
            <Route
              path="/hr/medecins/modify/:id"
              element={<ModifyDoctorPage />}
            />
            <Route path="/hr/medecins/:id" element={<DoctorDetailPage />} />

            {/* Registers */}
            <Route path="/hr/salaries" element={<ResourcePage key="/hr/salaries" config={registers.salaries} />} />
            <Route path="/hr/loans" element={<ResourcePage key="/hr/loans" config={registers.loans} />} />
            <Route path="/hr/leaves" element={<ResourcePage key="/hr/leaves" config={registers.leaves} />} />
            <Route path="/hr/assignments" element={<ResourcePage key="/hr/assignments" config={registers.assignments} />} />
            <Route path="/hr/sanctions" element={<ResourcePage key="/hr/sanctions" config={registers.sanctions} />} />
            <Route path="/hr/benefits" element={<ResourcePage key="/hr/benefits" config={registers.benefits} />} />
            <Route path="/hr/deductibles" element={<ResourcePage key="/hr/deductibles" config={registers.deductibles} />} />
            <Route path="/inventory/status-logs" element={<ResourcePage key="/inventory/status-logs" config={statusLogs} />} />
            <Route path="/inventory/assignment-logs" element={<ResourcePage key="/inventory/assignment-logs" config={assignmentLogs} />} />
            <Route path="/settings/overtimes" element={<ResourcePage key="/settings/overtimes" config={overtimes} />} />
            <Route path="/hr/schedules" element={<WeekSchedulePage />} />
            <Route path="/hr/worktime" element={<WorktimePage />} />
            <Route path="/documentation" element={<DocumentationPage />} />
            <Route path="/settings/system-settings/import" element={<ImportPage />} />

            {/* HR - Payroll */}
            <Route path="/hr/payroll/list" element={<PayrollListPage />} />
            <Route path="/hr/payroll/new" element={<PayrollNewPage />} />
            <Route path="/hr/payroll/:id" element={<PayrollDetailPage />} />
            <Route
              path="/hr/payroll/modify/:id/:empCode"
              element={<PayrollEditPage />}
            />
            <Route
              path="/hr/payroll/activation"
              element={<PayrollActivationPage />}
            />
            <Route
              path="/hr/payroll/print/:id"
              element={<PayrollPrintPage />}
            />
            <Route
              path="/hr/payroll/print/:id/:empCode"
              element={<EmployeePayrollSlipPrintPage />}
            />

            {/* Inventory */}
            <Route path="/inventory" element={<InventoryPage />} />

            {/* Weapons */}
            <Route
              path="/inventory/weapons/list"
              element={<WeaponListPage />}
            />
            <Route path="/inventory/weapons/new" element={<WeaponNewPage />} />
            <Route path="/inventory/weapons/:id" element={<WeaponEditPage />} />

            {/* Ammunition */}
            <Route
              path="/inventory/ammunition/list"
              element={<AmmunitionListPage />}
            />
            <Route
              path="/inventory/ammunition/new"
              element={<AmmunitionNewPage />}
            />
            <Route
              path="/inventory/ammunition/:id"
              element={<AmmunitionEditPage />}
            />

            {/* Equipment */}
            <Route
              path="/inventory/equipment/list"
              element={<EquipmentListPage />}
            />
            <Route
              path="/inventory/equipment/new"
              element={<EquipmentNewPage />}
            />
            <Route
              path="/inventory/equipment/:id"
              element={<EquipmentEditPage />}
            />

            {/* Vehicles */}
            <Route
              path="/inventory/vehicles/list"
              element={<VehicleListPage />}
            />
            <Route
              path="/inventory/vehicles/new"
              element={<VehicleNewPage />}
            />
            <Route
              path="/inventory/vehicles/:id"
              element={<VehicleEditPage />}
            />

            {/* Inventory */}
            <Route path="/inventory/new" element={<InventoryNewPage />} />
            <Route path="/inventory/list" element={<InventoryListPage />} />
            <Route path="/inventory/report" element={<InventoryReportPage />} />

            {/* Stock In */}
            <Route
              path="/inventory/stock-in/list"
              element={<StockInListPage />}
            />
            <Route
              path="/inventory/stock-in/new"
              element={<StockInNewPage />}
            />

            {/* Stock Assigned */}
            <Route
              path="/inventory/stock-assigned/list"
              element={<StockAssignedListPage />}
            />
            <Route
              path="/inventory/stock-assigned/new"
              element={<StockAssignedNewPage />}
            />

            {/* Stock Out */}
            <Route
              path="/inventory/stock-out/list"
              element={<StockOutListPage />}
            />
            <Route
              path="/inventory/stock-out/new"
              element={<StockOutNewPage />}
            />
            <Route
              path="/inventory/stock-out/:id"
              element={<StockOutDetailsPage />}
            />
            <Route
              path="/inventory/status-sum/list"
              element={<StatusSummaryListPage />}
            />
            <Route
              path="/inventory/status-sum/:id"
              element={<StatusSummaryDetailsPage />}
            />

            {/* Users */}
            <Route path="/settings/users/new" element={<NewUserPage />} />
            <Route path="/settings/users/list" element={<UserListPage />} />
            <Route path="/settings/invite/users" element={<InviteUserPage />} />
            <Route
              path="/settings/users/modify/:id"
              element={<ModifyUserPage />}
            />

            {/* Departments */}
            <Route
              path="/settings/departments/list"
              element={<DepartmentListPage />}
            />
            <Route
              path="/settings/departments/new"
              element={<NewDepartmentPage />}
            />
            <Route
              path="/settings/departments/modify/:id"
              element={<ModifyDepartmentPage />}
            />

            {/* Functions */}
            <Route
              path="/settings/functions/list"
              element={<FunctionListPage />}
            />
            <Route
              path="/settings/functions/new"
              element={<NewFunctionPage />}
            />
            <Route
              path="/settings/functions/modify/:id"
              element={<ModifyFunctionPage />}
            />

            {/* Schedules */}
            <Route
              path="/settings/schedules/list"
              element={<ScheduleListPage />}
            />
            <Route
              path="/settings/schedules/new"
              element={<NewSchedulePage />}
            />
            <Route
              path="/settings/schedules/modify/:id"
              element={<ModifySchedulePage />}
            />

            {/* Workstations */}
            <Route
              path="/settings/workstations/list"
              element={<WorkstationListPage />}
            />
            <Route
              path="/settings/workstations/new"
              element={<NewWorkstationPage />}
            />
            <Route
              path="/settings/workstations/new/address"
              element={<NewWorkstationAddressPage />}
            />
            <Route
              path="/settings/workstations/modify/:id"
              element={<ModifyWorkstationPage />}
            />
            <Route
              path="/settings/workstations/modify/:id/adddress"
              element={<ModifyWorkstationAddressPage />}
            />

            {/* Benefits & Advantages */}
            <Route
              path="/settings/benefits/list"
              element={<BenefitsListPage />}
            />
            <Route path="/settings/benefits/new" element={<NewBenefitPage />} />
            <Route
              path="/settings/benefits/modify/:id"
              element={<ModifyBenefitPage />}
            />

            {/* Loans */}
            <Route path="/settings/loans/list" element={<LoansListPage />} />
            <Route path="/settings/loans/new" element={<NewLoanPage />} />
            <Route path="/settings/deductions/list" element={<DeductionsListPage />} />
            <Route path="/settings/deductions/new" element={<NewDeductionPage />} />
            <Route
              path="/settings/deductions/modify/:id"
              element={<ModifyDeductionPage />}
            />
            <Route
              path="/settings/loans/modify/:id"
              element={<ModifyLoanPage />}
            />

            {/* Sanctions */}
            <Route
              path="/settings/sanctions/list"
              element={<SanctionsListPage />}
            />
            <Route
              path="/settings/sanctions/new"
              element={<NewSanctionPage />}
            />
            <Route
              path="/settings/sanctions/modify/:id"
              element={<ModifySanctionPage />}
            />

            {/* Leaves */}
            <Route path="/settings/leaves/list" element={<LeavesListPage />} />
            <Route path="/settings/leaves/new" element={<NewLeavePage />} />
            <Route
              path="/settings/leaves/modify/:id"
              element={<ModifyLeavePage />}
            />

            {/* System Settings - Super Admin Only */}
            <Route
              path="/settings/system-settings/list"
              element={<SystemSettingsListPage />}
            />
            <Route
              path="/settings/system-settings/system-config"
              element={<SystemConfigPage />}
            />
            <Route
              path="/settings/system-settings/api-keys"
              element={<APIKeysPage />}
            />
            <Route
              path="/settings/system-settings/backup-restore"
              element={<BackupRestorePage />}
            />
            <Route
              path="/settings/system-settings/audit-logs"
              element={<AuditLogsPage />}
            />
            <Route
              path="/settings/system-settings/maintenance"
              element={<MaintenancePage />}
            />
            <Route
              path="/settings/system-settings/health"
              element={<SystemHealthPage />}
            />

            {/* Log */}
            <Route path="/logs/system" element={<SystemLogPage />} />
            <Route path="/logs/access" element={<AccessLogPage />} />

            {/* Communication */}
            <Route path="/communication/messages" element={<MessagesPage />} />
            <Route path="/communication/announcements" element={<AnnouncementsPage />} />

            {/* Main */}
            <Route path="/" element={<HRDashboard />} />
            <Route path="/dashboard" element={<HRDashboard />} />
            <Route path="/siege-social" element={<SiegeSocialPage />} />
            <Route path="/branches" element={<BranchesPage />} />
            <Route path="/branches/new" element={<NewBranchPage />} />
            <Route path="/branches/edit/:id" element={<EditBranchPage />} />
            <Route path="/branch/:branchId" element={<BranchesPage />} />
          </Route>
        </Route>
        <Route path="*" element={<ErrorPage />} />
      </Routes>
    </Router>
  );
}

export default App;
