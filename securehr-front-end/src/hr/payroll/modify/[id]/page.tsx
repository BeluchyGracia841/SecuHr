import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ArrowLeft, AlertCircle, Loader2 } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import type { EmployeePayroll } from "@/types/payroll";
import { payrollService } from "@/service/payroll-service";

interface PayrollEditState {
  employeePayroll: EmployeePayroll | null;
  backlog: number;
  loans: { [key: string]: number };
  errors: { [key: string]: string };
  saved: boolean;
  isLoading: boolean;
}

interface Loan {
  id: string;
  name: string;
  active: boolean;
  currentAmount: number;
}

// NOTE: le backend n'a pas d'endpoint dédié pour lister les prêts actifs d'un employé
// pour une paie donnée. En attendant sa création, on garde une liste de référence simple
// basée sur les arriérés/prêts déjà présents sur la fiche de paie de l'employé.
function buildLoansFromEmployeePayroll(emp: EmployeePayroll): Loan[] {
  return [
    {
      id: "loan_principal",
      name: "Prêt / Avance sur salaire",
      active: (emp.empyr_tsloan ?? 0) > 0 || true,
      currentAmount: emp.empyr_tsloan ?? 0,
    },
  ];
}

export default function PayrollEditPage() {
  const { t } = useTranslation(["hrPayroll", "common"]);
  const navigate = useNavigate();
  const { id, empCode } = useParams<{ id: string; empCode: string }>();

  const [loans, setLoansList] = useState<Loan[]>([]);
  const [state, setState] = useState<PayrollEditState>({
    employeePayroll: null,
    backlog: 0,
    loans: {},
    errors: {},
    saved: false,
    isLoading: false,
  });
  const [isFetching, setIsFetching] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  useEffect(() => {
    if (!id || !empCode) return;
    const loadData = async () => {
      setIsFetching(true);
      try {
        const emp = await payrollService.getEmployeePayroll(id, empCode);
        if (!emp) {
          setFetchError(t("Employé introuvable dans cette paie."));
          return;
        }
        const loanList = buildLoansFromEmployeePayroll(emp);
        setLoansList(loanList);
        setState((prev) => ({
          ...prev,
          employeePayroll: emp,
          backlog: emp.empyr_backlog,
          loans: Object.fromEntries(
            loanList.map((l) => [l.id, l.currentAmount]),
          ),
        }));
      } catch (err) {
        console.error("Erreur de chargement:", err);
        setFetchError(t("Impossible de charger cette fiche de paie."));
      } finally {
        setIsFetching(false);
      }
    };
    loadData();
  }, [id, empCode]);

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (state.backlog < 0) {
      newErrors.backlog = t("Les arriérés ne peuvent pas être négatifs");
    }

    Object.entries(state.loans).forEach(([key, value]) => {
      if (value < 0) {
        newErrors[key] = t("Le montant du prêt ne peut pas être négatif");
      }
    });

    setState((prev) => ({ ...prev, errors: newErrors }));
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm() || !id || !empCode) return;

    setState((prev) => ({ ...prev, isLoading: true }));

    try {
      await payrollService.updateEmployeePayroll(id, empCode, {
        empyr_backlog: state.backlog,
        loans: state.loans,
      });

      const refreshed = await payrollService.getEmployeePayroll(id, empCode);
      setState((prev) => ({
        ...prev,
        isLoading: false,
        saved: true,
        employeePayroll: refreshed ?? prev.employeePayroll,
      }));

      setTimeout(() => {
        setState((prev) => ({ ...prev, saved: false }));
      }, 3000);
    } catch (err: unknown) {
      console.error("Erreur lors de la sauvegarde:", err);
      setState((prev) => ({
        ...prev,
        isLoading: false,
        errors: {
          ...prev.errors,
          global:
            (err as { response?: { data?: { message?: string } } })?.response
              ?.data?.message || t("Erreur lors de la sauvegarde."),
        },
      }));
    }
  };

  if (isFetching) {
    return (
      <div className="min-h-screen bg-[#f5f5f5] p-8">
        <p className="text-gray-600">{t("Chargement des données...")}</p>
      </div>
    );
  }

  if (fetchError || !state.employeePayroll) {
    return (
      <div className="min-h-screen bg-[#f5f5f5] p-8">
        <p className="text-red-600">{fetchError || t("Données indisponibles.")}</p>
        <Button onClick={() => navigate(-1)} variant="outline" className="mt-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          {t("Retour")}
        </Button>
      </div>
    );
  }

  const totalLoans = Object.values(state.loans).reduce((a, b) => a + b, 0);
  const hasErrors = Object.keys(state.errors).some(
    (k) => k !== "global" && state.errors[k],
  );

  return (
    <div className="min-h-screen bg-[#f5f5f5] p-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8 flex items-center gap-4">
          <Button
            onClick={() => navigate(-1)}
            variant="outline"
            className="text-[#111827]"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {t("Retour")}
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-[#111827]">
              {t("Modifier Fiche de Paie")}
            </h1>
            <p className="text-gray-600">
              {t("Employé:")} {state.employeePayroll.emp_code} | {t("ID:")}{" "}
              {state.employeePayroll.emp_id}
            </p>
          </div>
        </div>

        {state.saved && (
          <Alert className="mb-6 bg-green-50 border-green-200">
            <AlertCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-700">
              {t("Les modifications ont été enregistrées avec succès.")}
            </AlertDescription>
          </Alert>
        )}

        <Card className="p-8 border-gray-300">
          <div className="space-y-8">
            <div className="grid grid-cols-2 gap-6 pb-6 border-b border-gray-200">
              <div>
                <Label className="text-gray-600 text-sm">Salaire Brut</Label>
                <p className="text-2xl font-bold text-[#111827] mt-2">
                  {state.employeePayroll.empyr_gsalary.toLocaleString("fr-FR")}{" "}
                  €
                </p>
              </div>
              <div>
                <Label className="text-gray-600 text-sm">Prélèvements</Label>
                <p className="text-2xl font-bold text-[#111827] mt-2">
                  {state.employeePayroll.empyr_allwithdraws.toLocaleString(
                    "fr-FR",
                  )}{" "}
                  €
                </p>
              </div>
              <div>
                <Label className="text-gray-600 text-sm">Autres Revenus</Label>
                <p className="text-2xl font-bold text-[#111827] mt-2">
                  {state.employeePayroll.empyr_othearnings.toLocaleString(
                    "fr-FR",
                  )}{" "}
                  €
                </p>
              </div>
              <div>
                <Label className="text-gray-600 text-sm">Salaire Net</Label>
                <p className="text-2xl font-bold text-green-600 mt-2">
                  {state.employeePayroll.empyr_nsalary.toLocaleString("fr-FR")}{" "}
                  €
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="backlog" className="text-[#111827] font-semibold">
                Arriérés
              </Label>
              <div className="relative">
                <Input
                  id="backlog"
                  type="number"
                  min="0"
                  step="0.01"
                  value={state.backlog}
                  onChange={(e) => {
                    const value = Number(e.target.value);
                    setState((prev) => ({
                      ...prev,
                      backlog: value,
                      errors: { ...prev.errors, backlog: "" },
                    }));
                  }}
                  className={`pr-12 ${state.errors.backlog ? "border-red-500" : ""}`}
                  placeholder="0.00"
                />
                <span className="absolute right-3 top-3 text-gray-500">€</span>
              </div>
              {state.errors.backlog && (
                <p className="text-red-600 text-sm">{state.errors.backlog}</p>
              )}
              <p className="text-gray-500 text-sm">
                Montant des arriérés dus à l'employé
              </p>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-[#111827]">
                Remboursement des Prêts
              </h3>
              <div className="space-y-4">
                {loans.map((loan) => (
                  <div
                    key={loan.id}
                    className="space-y-2 p-4 bg-gray-50 rounded border border-gray-200"
                  >
                    <div className="flex justify-between items-start">
                      <Label
                        htmlFor={loan.id}
                        className="text-gray-700 font-medium"
                      >
                        {loan.name}
                      </Label>
                      <span
                        className={`px-2 py-1 rounded text-xs font-semibold ${loan.active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"}`}
                      >
                        {loan.active ? "Actif" : "Inactif"}
                      </span>
                    </div>
                    <div className="relative">
                      <Input
                        id={loan.id}
                        type="number"
                        min="0"
                        step="0.01"
                        value={state.loans[loan.id] ?? 0}
                        onChange={(e) => {
                          const value = Number(e.target.value);
                          setState((prev) => ({
                            ...prev,
                            loans: { ...prev.loans, [loan.id]: value },
                            errors: { ...prev.errors, [loan.id]: "" },
                          }));
                        }}
                        disabled={!loan.active}
                        className={`pr-12 ${state.errors[loan.id] ? "border-red-500" : ""}`}
                        placeholder="0.00"
                      />
                      <span className="absolute right-3 top-3 text-gray-500">
                        €
                      </span>
                    </div>
                    {state.errors[loan.id] && (
                      <p className="text-red-600 text-sm">
                        {state.errors[loan.id]}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              <div className="p-4 bg-amber-50 rounded border border-amber-200">
                <div className="flex justify-between items-center">
                  <Label className="text-amber-900 font-semibold">
                    Total Prêts
                  </Label>
                  <p className="text-xl font-bold text-amber-900">
                    {totalLoans.toLocaleString("fr-FR")} €
                  </p>
                </div>
              </div>
            </div>

            {(hasErrors || state.errors.global) && (
              <Alert className="bg-red-50 border-red-200">
                <AlertCircle className="h-4 w-4 text-red-600" />
                <AlertDescription className="text-red-700">
                  {state.errors.global ||
                    "Champ vide ou saisie invalide. Veuillez corriger les erreurs ci-dessus."}
                </AlertDescription>
              </Alert>
            )}

            <div className="flex gap-4 justify-end pt-6 border-t border-gray-200">
              <Button
                onClick={() => navigate(-1)}
                variant="outline"
                className="text-[#111827]"
              >
                Ignore
              </Button>
              <Button
                onClick={handleSave}
                disabled={state.isLoading || hasErrors}
                className="bg-[#ff6600] hover:bg-[#e55a00] text-white"
              >
                {state.isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : null}
                {state.isLoading ? "Enregistrement..." : "Sauvegarde"}
              </Button>
              <Button
                onClick={() => navigate(-1)}
                variant="outline"
                className="text-[#111827]"
              >
                Ferme
              </Button>
            </div>
          </div>
        </Card>

        <Card className="mt-6 p-4 bg-amber-50 border-amber-200">
          <h4 className="font-semibold text-amber-900 mb-2">Notes</h4>
          <ul className="text-sm text-amber-800 space-y-1 list-disc list-inside">
            <li>Les arriérés représentent le montant dû à l'employé</li>
            <li>Les prêts actifs peuvent être modifiés</li>
            <li>Les prêts inactifs ne peuvent pas être modifiés</li>
            <li>Les modifications seront répercutées sur la fiche de paie</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
