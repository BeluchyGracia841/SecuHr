import {
  Users,
  Calendar,
  AlertTriangle,
  DollarSign,
  Briefcase,
  Shield,
  KeyRound,
  FileArchive,
  UserCheck,
  ClipboardList,
  MapPin,
  Building2,
} from "lucide-react";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import {
  getBranchesForDashboard,
  type BranchDashboardData,
} from "../service/branch-service";
import { authService } from "@/service/auth-service";
import { getEmployees, type Employee } from "@/service/employe-service";
import { allowed } from "@/lib/allowed"

export default function HRDashboard() {
  const { t } = useTranslation("modules");
  const user = authService.getCurrentUser();
  const isSuperAdmin = user?.userRole === "super_admin";
  const [selectedBranch, setSelectedBranch] = useState(
    isSuperAdmin ? "all" : String(user?.branchId ?? "all"),
  );
  const [branchesData, setBranchesData] = useState<BranchDashboardData[]>([]);
  const [recentEmployees, setRecentEmployees] = useState<Employee[]>([]);

  // Fetch branches from backend
  useEffect(() => {
    const fetchBranches = async () => {
      try {
        const data = await getBranchesForDashboard();
        setBranchesData(data);
        if (!allowed("hrRead")) return;
        const employees = await getEmployees();
        setRecentEmployees(employees.slice(-5).reverse());
      } catch (error) {
        console.error("Erreur lors du chargement des branches:", error);
      }
    };
    fetchBranches();
  }, []);

  const getCurrentData = (): BranchDashboardData => {
    if (selectedBranch === "all") {
      return branchesData.reduce(
        (acc, branch) => ({
          id: 0,
          name: "Toutes les branches",
          location: "",
          address: "",
          phone: "",
          manager: "",
          employees: acc.employees + branch.employees,
          status: "active" as const,
          type: "headquarters" as const,
          activePosts: acc.activePosts + branch.activePosts,
          employeesOnLeave: acc.employeesOnLeave + branch.employeesOnLeave,
          loansAmount: acc.loansAmount + branch.loansAmount,
          presentToday: acc.presentToday + branch.presentToday,
          activeSanctions: acc.activeSanctions + branch.activeSanctions,
          leaveRequests: acc.leaveRequests + branch.leaveRequests,
        }),
        {
          id: 0,
          name: "",
          location: "",
          address: "",
          phone: "",
          manager: "",
          employees: 0,
          status: "active",
          type: "headquarters",
          activePosts: 0,
          employeesOnLeave: 0,
          loansAmount: 0,
          presentToday: 0,
          activeSanctions: 0,
          leaveRequests: 0,
        },
      );
    }
    return (
      branchesData.find((branch) => branch.id.toString() === selectedBranch) ||
      branchesData[0] || {
        id: 0,
        name: "Aucune branche",
        location: "",
        address: "",
        phone: "",
        manager: "",
        employees: 0,
        status: "active" as const,
        type: "headquarters" as const,
        activePosts: 0,
        employeesOnLeave: 0,
        loansAmount: 0,
        presentToday: 0,
        activeSanctions: 0,
        leaveRequests: 0,
      }
    );
  };

  const currentData = getCurrentData();

  return (
    <div className="min-h-screen bg-background">

      <main className="container mx-auto px-6 py-8">
        <div className="mb-6">
          <div className="flex flex-wrap gap-3 items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                {t("Tableau de bord")}
              </h1>
              <p className="text-muted-foreground">
                {t("Vue globale de la réalité opérationnelle")}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              {isSuperAdmin && (
                <Select
                  value={selectedBranch}
                  onValueChange={setSelectedBranch}
                >
                  <SelectTrigger className="w-64">
                    <Building2 className="w-4 h-4 mr-2" />
                    <SelectValue placeholder={t("Sélectionner une branche")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t("Toutes les branches")}</SelectItem>
                    {branchesData.map((branch) => (
                      <SelectItem key={branch.id} value={branch.id.toString()}>
                        {branch.name} - {branch.location}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              {!isSuperAdmin && branchesData.length > 0 && (
                <div className="flex items-center px-4 py-2 bg-accent/50 rounded-lg">
                  <Building2 className="w-4 h-4 mr-2" />
                  <span>
                    {currentData.name}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t("Postes actifs")}
              </CardTitle>
              <MapPin className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {currentData.activePosts}
              </div>
              <p className="text-xs text-muted-foreground">
                {t("Postes de sécurité")}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t("Employés")}</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{currentData.employees}</div>
              <p className="text-xs text-muted-foreground">
                {t("{{count}} en congé", { count: currentData.employeesOnLeave })}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t("Présences aujourd'hui")}
              </CardTitle>
              <UserCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {currentData.presentToday}
              </div>
              <p className="text-xs text-muted-foreground">{t("Agents présents")}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t("Prêts et avances")}
              </CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {(
                  currentData.loansAmount
                ).toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">
                {t("Montants mobilisés")}
              </p>
            </CardContent>
          </Card>
        </div>

        {selectedBranch === "all" && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>{t("Répartition par branche")}</CardTitle>
              <CardDescription>
                {t("Données détaillées pour chaque division")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {branchesData.map((branch) => (
                  <div key={branch.id} className="p-4 border rounded-lg">
                    <div className="flex flex-wrap gap-3 items-center justify-between mb-2">
                      <h4 className="font-semibold">{branch.name}</h4>
                      <Badge variant="outline">{branch.location}</Badge>
                    </div>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span>{t("Postes")}:</span>
                        <span className="font-medium">
                          {branch.activePosts}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>{t("Employés")}:</span>
                        <span className="font-medium">{branch.employees}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>{t("Présents")}:</span>
                        <span className="font-medium">
                          {branch.presentToday}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>{t("Prêts")}:</span>
                        <span className="font-medium">
                          {branch.loansAmount.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>{t("Activité récente")}</CardTitle>
              <CardDescription>{t("Dernières actions du personnel")}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentEmployees.length === 0 && (
                  <p className="text-sm text-muted-foreground">
                    {t("Aucune activité récente.")}
                  </p>
                )}
                {recentEmployees.map((emp) => (
                  <div
                    key={emp.emp_code}
                    className="flex items-center space-x-4 p-3 rounded-lg bg-muted/50"
                  >
                    <div className="w-2 h-2 bg-accent rounded-full"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">
                        {t("{{name}} a été ajouté(e)", { name: `${emp.emp_firstname} ${emp.emp_lastname}` })}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {t("Code")} : {emp.emp_code} • {t("Statut")} : {emp.emp_status}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t("Actions rapides")}</CardTitle>
              <CardDescription>{t("Accès direct aux modules clés")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link to="/hr/employees/list">
                <Button
                  className="w-full justify-start bg-transparent text-[#111827] font-semibold hover:text-[#ff6600]"
                  variant="outline"
                >
                  <Users className="w-4 h-4 mr-2 text-[#ff6600]" />
                  {t("Gérer les employés")}
                </Button>
              </Link>
              <Link to="/hr/schedules">
                <Button
                  className="w-full justify-start bg-transparent text-[#111827] font-semibold hover:text-[#ff6600]"
                  variant="outline"
                >
                  <Calendar className="w-4 h-4 mr-2 text-[#ff6600]" />
                  {t("Gérer les horaires")}
                </Button>
              </Link>
              <Link to="/hr/sanctions">
                <Button
                  className="w-full justify-start bg-transparent text-[#111827] font-semibold hover:text-[#ff6600]"
                  variant="outline"
                >
                  <AlertTriangle className="w-4 h-4 mr-2 text-[#ff6600]" />
                  {t("Gérer les sanctions")}
                </Button>
              </Link>
              <Link to="/hr/loans">
                <Button
                  className="w-full justify-start bg-transparent text-[#111827] font-semibold hover:text-[#ff6600]"
                  variant="outline"
                >
                  <DollarSign className="w-4 h-4 mr-2 text-[#ff6600]" />
                  {t("Gérer les prêts")}
                </Button>
              </Link>
              <Link to="/hr/worktime">
                <Button
                  className="w-full justify-start bg-transparent text-[#111827] font-semibold hover:text-[#ff6600]"
                  variant="outline"
                >
                  <ClipboardList className="w-4 h-4 mr-2 text-[#ff6600]" />
                  {t("Temps de travail")}
                </Button>
              </Link>
              <Link to="/settings/workstations/list">
                <Button
                  className="w-full justify-start bg-transparent text-[#111827] font-semibold hover:text-[#ff6600]"
                  variant="outline"
                >
                  <Briefcase className="w-4 h-4 mr-2 text-[#ff6600]" />
                  {t("Gérer les postes")}
                </Button>
              </Link>
              <Link to="/documentation">
                <Button
                  className="w-full justify-start bg-transparent text-[#111827] font-semibold hover:text-[#ff6600]"
                  variant="outline"
                >
                  <FileArchive className="w-4 h-4 mr-2 text-[#ff6600]" />
                  {t("Documents administratifs")}
                </Button>
              </Link>
              <Link to="/inventory/report">
              <Button
                className="w-full justify-start bg-transparent text-[#111827] font-semibold hover:text-[#ff6600]"
                variant="outline"
              >
                <Shield className="w-4 h-4 mr-2 text-[#ff6600]" />
                {t("Inventaire matériel")}
              </Button>
              </Link>
              <Link to="/settings/users/list">
              <Button
                className="w-full justify-start bg-transparent text-[#111827] font-semibold hover:text-[#ff6600]"
                variant="outline"
              >
                <KeyRound className="w-4 h-4 mr-2 text-[#ff6600]" />
                {t("Gestion des accès")}
              </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>{t("Alertes & échéances")}</CardTitle>
            <CardDescription>
              {t("Demandes de congé et sanctions du mois")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {currentData.leaveRequests + currentData.activeSanctions === 0 && (
              <p className="text-sm text-muted-foreground">{t("Aucune alerte pour le moment.")}</p>
            )}
            <div className="space-y-2 text-sm">
              {currentData.leaveRequests > 0 && (
                <Link to="/hr/leaves" className="block hover:underline">
                  {t("{{count}} demande(s) de congé à traiter", { count: currentData.leaveRequests })}
                </Link>
              )}
              {currentData.activeSanctions > 0 && (
                <Link to="/hr/sanctions" className="block hover:underline">
                  {t("{{count}} sanction(s) ce mois-ci", { count: currentData.activeSanctions })}
                </Link>
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
