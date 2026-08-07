# Payroll Module (Paie) - Frontend Implementation

## Overview
Complete frontend implementation of the Payroll (Paie) menu system with all required screens, components, and services. The module uses mock data and is ready to be connected to backend APIs.

## File Structure

```
src/
├── types/
│   └── payroll.ts                          # TypeScript interfaces for payroll data
├── service/
│   └── payroll-service.ts                  # API service layer (ready for backend integration)
└── hr/
    └── payroll/
        ├── list/
        │   └── page.tsx                    # Fig. 81 - Payroll List Page
        ├── [id]/
        │   └── page.tsx                    # Fig. 82 - Detailed Payroll (Employee List)
        ├── modify/
        │   └── [id]/
        │       └── page.tsx                # Fig. 86 - Payroll Edit (Backlog & Loans)
        ├── new/
        │   └── page.tsx                    # Create New Payroll Page
        ├── activation/
        │   └── page.tsx                    # Fig. 88 - Activation Component
        ├── print/
        │   ├── [id]/
        │   │   └── page.tsx                # Fig. 85 - Payroll Print
        │   └── [id]/
        │       └── [empCode]/
        │           └── page.tsx            # Fig. 87 - Employee Payroll Slip Print
```

## Implemented Features

### 1. **Payroll List (Fig. 81)** - `src/hr/payroll/list/page.tsx`
- Display all generated payrolls in chronological order
- Advanced search with dual filter groups (AND/OR logic)
- Search fields: Paie, Date, Période, Salaire brut, Prélèvement, Salaire net
- Filter operators: égal à, contient, plus grand que, plus petit que
- Actions per payroll:
  - **Poste**: Post/finalize payroll (with confirmation dialog)
  - **Affiche**: View detailed payroll
  - **Efface**: Delete payroll (only if "En cours")
  - **Imprime**: Print payroll
- Export to Excel/CSV
- Create new payroll button

### 2. **Detailed Payroll (Fig. 82)** - `src/hr/payroll/[id]/page.tsx`
- Display employee payroll details in table format
- Columns: Employee, ID, Gross Salary, Other Earnings, Withdrawals, Backlog, Net Salary
- Search functionality with filters
- Actions per employee:
  - **Modifie**: Edit backlog and loan repayments (only if payroll is "En cours")
  - **Imprime**: Print individual payroll slip
- Post button (only if payroll is "En cours")
- Export capabilities

### 3. **Payroll Edit (Fig. 86)** - `src/hr/payroll/modify/[id]/page.tsx`
- Modify only editable fields:
  - **Arriérés**: Employee backlog/arrears
  - **Prêts**: Active loan repayments
- Form validation with error handling
- Save button to persist changes
- Ignore button to discard changes
- Close button to return
- Summary display of salary components

### 4. **Create New Payroll** - `src/hr/payroll/new/page.tsx`
- Form to create new payroll with:
  - Payroll name
  - Start date
  - End date
- Validation ensures dates are valid and unique
- Automatic initialization with "En cours" status
- Auto-creation of employee payroll instances

### 5. **Activation Component (Fig. 88)** - `src/hr/payroll/activation/page.tsx`
- Toggle between "Présence" (Worktime) and "Paie" (Payroll) modes
- For Présence:
  - Lists available worktime records (only if payroll is "En cours")
  - Shows format: "31 mars 2026 - 6 avril 2026"
- For Paie:
  - Shows latest generated payroll
  - Displays current status
- Active/Deactivate buttons with conditional enabling
- Status-based button states (context-aware)

### 6. **Payroll Print (Fig. 85)** - `src/hr/payroll/print/[id]/page.tsx`
- Professional payroll sheet layout
- Summary table with:
  - Total gross salaries
  - Other earnings
  - Total withdrawals
  - Total net salaries
- Print-optimized styling
- PDF download button
- Print button with browser print dialog

### 7. **Employee Payroll Slip Print (Fig. 87)** - `src/hr/payroll/print/[id]/[empCode]/page.tsx`
- Individual payroll slip for employee
- Detailed breakdown:
  - Basic salary
  - Overtime hours
  - Benefits
  - Deductibles/Taxes
  - Loan repayments
  - Sanctions
  - Arrears
- Three-column summary (Gross, Deductions, Net)
- Professional format suitable for employee records
- Print and PDF export capabilities

## Data Types

### Payroll Interface
```typescript
interface Payroll {
  pyr_code: string           // Format: aaaa.mm.ii (e.g., 2026.04.01)
  pyr_date: string           // ISO date
  pyr_name: string           // Agency name for payroll
  pyr_startdate: string      // Period start
  pyr_endate: string         // Period end
  pyr_status: "En cours" | "Finalisée"
  pyr_tgsalary: number       // Total gross
  other_tearnings: number    // Total overtime + benefits
  pyr_twithdraw: number      // Total deductions
  pyr_tnsalary: number       // Total net
}
```

### EmployeePayroll Interface
```typescript
interface EmployeePayroll {
  pry_code: string           // Payroll reference
  emp_code: string           // Employee code
  empyr_name: string         // Payroll name
  emp_id: string             // Employee ID
  empyr_gsalary: number      // Gross salary
  empyr_othearnings: number  // Overtime + benefits total
  empyr_backlog: number      // Employee arrears
  empyr_allwithdraws: number // Total deductions
  empyr_nsalary: number      // Net salary
  // Optional fields for breakdown
  empyr_tovertime?: number
  empyr_tbenefit?: number
  empyr_tdeductible?: number
  empyr_tsloan?: number
  empyr_tsanc?: number
}
```

## Service Layer

### payrollService - `src/service/payroll-service.ts`
Ready-to-use API service methods:
- `getPayrolls()` - Fetch all payrolls
- `getPayrollByCode(pyrCode)` - Fetch specific payroll
- `createPayroll(data)` - Create new payroll
- `updatePayrollStatus(pyrCode, status)` - Change payroll status
- `deletePayroll(pyrCode)` - Delete payroll
- `getEmployeePayrolls(pyrCode)` - Get employees for payroll
- `getEmployeePayroll(pyrCode, empCode)` - Get specific employee payroll
- `updateEmployeePayroll(pyrCode, empCode, data)` - Update employee details
- `generatePayroll(data)` - Generate new payroll
- `postPayroll(pyrCode)` - Finalize payroll
- `reactivatePayroll(pyrCode)` - Reactivate payroll
- `getWorktimeRecords(pyrCode)` - Get worktime data
- `reactivateWorktime(pyrCode, worktimeId)` - Reactivate worktime

## UI Features

### Search Functionality
- Dual-group search filters with AND/OR logic
- Smart operator selection based on field type:
  - Text fields: "égal à", "contient"
  - Number fields: "égal à", "plus grand que", "plus petit que", "entre"
  - Date fields: "avant", "après", "entre", "égal à"

### Form Validation
- Real-time error display
- Red border highlighting for invalid fields
- Prevents saving with validation errors
- User-friendly error messages

### User Feedback
- Success/Error alerts
- Loading indicators for async operations
- Confirmation dialogs for critical actions
- Toast-like notifications

### Responsive Design
- Mobile-friendly layouts
- Overflow tables with horizontal scroll
- Grid-based form layouts
- Accessible button states

## Mock Data

The module comes with default mock data for testing:
- 3 payroll records (April, March, February 2026)
- 3 employee payroll records per payroll
- 4 worktime records for activation testing
- 2 mock loan types per employee

## Integration Points

### To Connect Backend:

1. **Update payroll-service.ts**: Replace TODO comments with actual `axiosInstance` calls
2. **Environment Variables**: Set API endpoints in `.env`
3. **Authentication**: Use existing auth context/tokens
4. **Error Handling**: Implement error boundaries and user feedback

### Example Backend Integration:
```typescript
// In payrollService.getPayrolls():
const response = await axiosInstance.get('/api/payroll');
return response.data;
```

## Styling

- Consistent with existing application theme:
  - Primary color: `#001f3f` (Navy)
  - Accent color: `#ff6600` (Orange)
  - Status colors: Green (Active), Blue (In Progress), Red (Inactive)
- Tailwind CSS classes for all styling
- Print-optimized CSS for print pages

## Navigation Routes

```
/hr/payroll/list              → Payroll List
/hr/payroll/new               → Create New Payroll
/hr/payroll/:id               → Payroll Details
/hr/payroll/modify/:id        → Edit Payroll (backlog/loans)
/hr/payroll/print/:id         → Print Payroll
/hr/payroll/print/:id/:empCode → Print Employee Slip
/hr/payroll/activation        → Activation/Deactivation
```

## Notes

- All pages use mock data for demonstration
- Frontend is fully functional with mock data
- Ready for backend integration at any time
- No breaking changes needed when connecting to backend
- Form validation is client-side; add server-side validation
- Search functionality works with mock data as placeholder

## Next Steps

1. Configure API endpoints in environment variables
2. Update `payroll-service.ts` with actual API calls
3. Connect authentication tokens if required
4. Implement error handling and retry logic
5. Add loading skeletons for better UX
6. Connect real employee and payroll data
