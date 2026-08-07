import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, AlertCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface ActivationState {
  activationType: "Aucun" | "Présence" | "Paie";
  selectedItem: string;
  payrollStatus: "En cours" | "Finalisée";
  isLoading: boolean;
  message: string;
}

interface WorktimeRecord {
  id: string;
  startDate: string;
  endDate: string;
  display: string;
}

interface PayrollRecord {
  code: string;
  name: string;
  status: "En cours" | "Finalisée";
}

// Mock data
const MOCK_WORKTIMES: WorktimeRecord[] = [
  {
    id: "wt_001",
    startDate: "2026-03-31",
    endDate: "2026-04-06",
    display: "31 mars 2026 - 6 avril 2026",
  },
  {
    id: "wt_002",
    startDate: "2026-04-07",
    endDate: "2026-04-13",
    display: "7 avril 2026 - 13 avril 2026",
  },
  {
    id: "wt_003",
    startDate: "2026-04-14",
    endDate: "2026-04-20",
    display: "14 avril 2026 - 20 avril 2026",
  },
];

const MOCK_PAYROLLS: PayrollRecord[] = [
  { code: "2026.04.01", name: "Paie Avril 2026", status: "En cours" },
  { code: "2026.03.02", name: "Paie Mars 2026", status: "Finalisée" },
];

const LATEST_PAYROLL = MOCK_PAYROLLS[0];

export default function ActivationPage() {
  const navigate = useNavigate();
  const [state, setState] = useState<ActivationState>({
    activationType: "Aucun",
    selectedItem: "",
    payrollStatus: LATEST_PAYROLL.status,
    isLoading: false,
    message: "",
  });

  const getAvailableItems = () => {
    if (state.activationType === "Présence") {
      // Only show worktimes if payroll status is "En cours"
      return state.payrollStatus === "En cours" ? MOCK_WORKTIMES : [];
    } else if (state.activationType === "Paie") {
      return MOCK_PAYROLLS;
    }
    return [];
  };

  const canActivate = () => {
    if (state.activationType === "Paie") {
      return state.payrollStatus === "Finalisée";
    }
    return state.selectedItem !== "";
  };

  const canDeactivate = () => {
    if (state.activationType === "Paie") {
      return state.payrollStatus === "En cours";
    }
    return state.selectedItem !== "";
  };

  const handleActivate = () => {
    setState((prev) => ({ ...prev, isLoading: true, message: "" }));

    // Simulate processing
    setTimeout(() => {
      const itemName =
        state.activationType === "Paie"
          ? LATEST_PAYROLL.name
          : state.selectedItem;
      setState((prev) => ({
        ...prev,
        isLoading: false,
        message: `${itemName} a été réactivée avec succès.`,
        payrollStatus:
          state.activationType === "Paie" ? "En cours" : prev.payrollStatus,
      }));
    }, 1500);
  };

  const handleDeactivate = () => {
    setState((prev) => ({ ...prev, isLoading: true, message: "" }));

    // Simulate processing
    setTimeout(() => {
      const itemName =
        state.activationType === "Paie"
          ? LATEST_PAYROLL.name
          : state.selectedItem;
      setState((prev) => ({
        ...prev,
        isLoading: false,
        message: `${itemName} a été désactivée/postée avec succès.`,
        payrollStatus:
          state.activationType === "Paie" ? "Finalisée" : prev.payrollStatus,
      }));
    }, 1500);
  };

  const handleTypeChange = (value: string) => {
    setState((prev) => ({
      ...prev,
      activationType: value as "Aucun" | "Présence" | "Paie",
      selectedItem: "",
      message: "",
    }));
  };

  const handleSelectionChange = (value: string) => {
    setState((prev) => ({
      ...prev,
      selectedItem: value,
      message: "",
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#001f3f] to-[#003366] p-8 flex items-center justify-center">
      <Card className="w-full max-w-lg border-gray-300">
        <div className="p-8">
          <h1 className="text-2xl font-bold text-[#001f3f] mb-2">
            Activation d'Horaire ou de Paie
          </h1>
          <p className="text-gray-600 mb-6">
            Gérez l'activation et la désactivation des paies et des horaires de
            travail
          </p>

          <div className="space-y-6">
            {/* Type Selection */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-[#001f3f]">
                Type à activer/désactiver
              </label>
              <Select
                value={state.activationType}
                onValueChange={handleTypeChange}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Aucun">Aucun</SelectItem>
                  <SelectItem value="Présence">Présence</SelectItem>
                  <SelectItem value="Paie">Paie</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Item Selection */}
            {state.activationType !== "Aucun" && (
              <div className="space-y-2">
                <label className="text-sm font-semibold text-[#001f3f]">
                  Sélectionner{" "}
                  {state.activationType === "Présence"
                    ? "un horaire"
                    : "une paie"}
                </label>
                <Select
                  value={state.selectedItem || "none"}
                  onValueChange={(v) =>
                    handleSelectionChange(v === "none" ? "" : v)
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Spécifier" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Spécifier</SelectItem>
                    {getAvailableItems().map((item: any) => (
                      <SelectItem
                        key={item.id || item.code}
                        value={item.id || item.code}
                      >
                        {item.display || item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {state.activationType === "Présence" &&
                  state.payrollStatus !== "En cours" && (
                    <Alert className="bg-yellow-50 border-yellow-200">
                      <AlertCircle className="h-4 w-4 text-yellow-600" />
                      <AlertDescription className="text-yellow-700">
                        Les horaires ne peuvent être affichés que si le statut
                        de la paie est "En cours".
                      </AlertDescription>
                    </Alert>
                  )}
              </div>
            )}

            {/* Message Display */}
            {state.message && (
              <Alert className="bg-green-50 border-green-200">
                <AlertCircle className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-700">
                  {state.message}
                </AlertDescription>
              </Alert>
            )}

            {/* Current Status Info */}
            {state.activationType === "Paie" && (
              <div className="p-4 bg-blue-50 rounded border border-blue-200">
                <h4 className="font-semibold text-blue-900 mb-2">
                  Statut Actuel
                </h4>
                <div className="space-y-2 text-sm text-blue-800">
                  <p>
                    <span className="font-medium">Paie:</span>{" "}
                    {LATEST_PAYROLL.name}
                  </p>
                  <p>
                    <span className="font-medium">Code:</span>{" "}
                    {LATEST_PAYROLL.code}
                  </p>
                  <p>
                    <span className="font-medium">Statut:</span>{" "}
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold ${
                        state.payrollStatus === "En cours"
                          ? "bg-blue-200 text-blue-900"
                          : "bg-green-200 text-green-900"
                      }`}
                    >
                      {state.payrollStatus}
                    </span>
                  </p>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3 justify-end pt-4">
              <Button
                onClick={() => navigate(-1)}
                variant="outline"
                className="text-[#001f3f]"
              >
                Ignore
              </Button>
              <Button
                onClick={handleActivate}
                disabled={
                  !canActivate() ||
                  state.isLoading ||
                  state.activationType === "Aucun"
                }
                className={`${canActivate() ? "bg-green-600 hover:bg-green-700" : "bg-gray-400"} text-white`}
              >
                {state.isLoading && (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                )}
                Active
              </Button>
              <Button
                onClick={handleDeactivate}
                disabled={
                  !canDeactivate() ||
                  state.isLoading ||
                  state.activationType === "Aucun"
                }
                className={`${canDeactivate() ? "bg-red-600 hover:bg-red-700" : "bg-gray-400"} text-white`}
              >
                {state.isLoading && (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                )}
                Désactive
              </Button>
            </div>
          </div>

          {/* Information Section */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <h4 className="font-semibold text-[#001f3f] mb-3">Information</h4>
            <ul className="text-sm text-gray-600 space-y-2 list-disc list-inside">
              <li>
                <strong>Présence:</strong> Réactive les horaires pour
                modification
              </li>
              <li>
                <strong>Paie:</strong> Bascule le statut entre "En cours" et
                "Finalisée"
              </li>
              <li>L'activation rendra les données modifiables</li>
              <li>La désactivation finalisera et verrouillera les données</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
}
