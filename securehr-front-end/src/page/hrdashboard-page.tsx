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
import { getEmployees, type Employee } from "@/service/employe-service";

type UserRole = "super_admin" | "admin" | "user";

export default function HRDashboard() {
  const [selectedBranch, setSelectedBranch] = useState("all");
  const [userRole] = useState<UserRole>("admin");
  const [branchesData, setBranchesData] = useState<BranchDashboardData[]>([]);
  const [loading, setLoading] = useState(true);
  const [recentEmployees, setRecentEmployees] = useState<Employee[]>([]);

  // Fetch branches from backend
  useEffect(() => {
    const fetchBranches = async () => {
      try {
        const data = await getBranchesForDashboard();
        setBranchesData(data);
        const employees = await getEmployees();
        setRecentEmployees(employees.slice(-5).reverse());
      } catch (error) {
        console.error("Erreur lors du chargement des branches:", error);
      } finally {
        setLoading(false);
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
          advancesAmount: acc.advancesAmount + branch.advancesAmount,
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
          advancesAmount: 0,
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
        advancesAmount: 0,
        presentToday: 0,
        activeSanctions: 0,
        leaveRequests: 0,
      }
    );
  };

  const currentData = getCurrentData();

  return (
    <div className="min-h-screen bg-background">
      {/* <SharedHeader
        title="Tableau de bord"
        description="Vue globale de la réalité opérationnelle"
        userRole={userRole}
      /> */}

      <main className="container mx-auto px-6 py-8">
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                Tableau de bord
              </h1>
              <p className="text-muted-foreground">
                Vue globale de la réalité opérationnelle
              </p>
            </div>
            <div className="flex items-center space-x-4">
              {userRole === "super_admin" && (
                <Select
                  value={selectedBranch}
                  onValueChange={setSelectedBranch}
                >
                  <SelectTrigger className="w-64">
                    <Building2 className="w-4 h-4 mr-2" />
                    <SelectValue placeholder="Sélectionner une branche" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes les branches</SelectItem>
                    {branchesData.map((branch) => (
                      <SelectItem key={branch.id} value={branch.id.toString()}>
                        {branch.name} - {branch.location}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              {userRole === "admin" && branchesData.length > 0 && (
                <div className="flex items-center px-4 py-2 bg-accent/50 rounded-lg">
                  <Building2 className="w-4 h-4 mr-2" />
                  <span>
                    {branchesData[0].name} - {branchesData[0].location}
                  </span>
                </div>
              )}
              {userRole === "user" && (
                <div className="flex items-center px-4 py-2 bg-muted/50 rounded-lg">
                  <Building2 className="w-4 h-4 mr-2" />
                  <span>Bienvenue sur votre tableau de bord</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Postes actifs
              </CardTitle>
              <MapPin className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {currentData.activePosts}
              </div>
              <p className="text-xs text-muted-foreground">
                Postes de sécurité
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Employés</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{currentData.employees}</div>
              <p className="text-xs text-muted-foreground">
                {currentData.employeesOnLeave} en congé
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Présences aujourd'hui
              </CardTitle>
              <UserCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {currentData.presentToday}
              </div>
              <p className="text-xs text-muted-foreground">Agents présents</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Prêts et avances
              </CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                $
                {(
                  currentData.loansAmount + currentData.advancesAmount
                ).toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">
                Montants mobilisés
              </p>
            </CardContent>
          </Card>
        </div>

        {selectedBranch === "all" && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Répartition par branche</CardTitle>
              <CardDescription>
                Données détaillées pour chaque division
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {branchesData.map((branch) => (
                  <div key={branch.id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold">{branch.name}</h4>
                      <Badge variant="outline">{branch.location}</Badge>
                    </div>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span>Postes:</span>
                        <span className="font-medium">
                          {branch.activePosts}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Employés:</span>
                        <span className="font-medium">{branch.employees}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Présents:</span>
                        <span className="font-medium">
                          {branch.presentToday}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Prêts:</span>
                        <span className="font-medium">
                          ${branch.loansAmount.toLocaleString()}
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
              <CardTitle>Activité récente</CardTitle>
              <CardDescription>Dernières actions du personnel</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentEmployees.length === 0 && (
                  <p className="text-sm text-muted-foreground">
                    Aucune activité récente.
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
                        {emp.emp_firstname} {emp.emp_lastname} a été ajouté(e)
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Code : {emp.emp_code} • Statut : {emp.emp_status}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Actions rapides</CardTitle>
              <CardDescription>Accès direct aux modules clés</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link to="/hr/employees/list">
                <Button
                  className="w-full justify-start bg-transparent text-[#001f3f] font-semibold hover:text-[#ff6600]"
                  variant="outline"
                >
                  <Users className="w-4 h-4 mr-2 text-[#ff6600]" />
                  Gérer les employés
                </Button>
              </Link>
              <Link to="/settings/schedules/list">
                <Button
                  className="w-full justify-start bg-transparent text-[#001f3f] font-semibold hover:text-[#ff6600]"
                  variant="outline"
                >
                  <Calendar className="w-4 h-4 mr-2 text-[#ff6600]" />
                  Gérer les horaires
                </Button>
              </Link>
              <Link to="/settings/sanctions/list">
                <Button
                  className="w-full justify-start bg-transparent text-[#001f3f] font-semibold hover:text-[#ff6600]"
                  variant="outline"
                >
                  <AlertTriangle className="w-4 h-4 mr-2 text-[#ff6600]" />
                  Gérer les sanctions
                </Button>
              </Link>
              <Link to="/settings/loans/list">
                <Button
                  className="w-full justify-start bg-transparent text-[#001f3f] font-semibold hover:text-[#ff6600]"
                  variant="outline"
                >
                  <DollarSign className="w-4 h-4 mr-2 text-[#ff6600]" />
                  Gérer les prêts
                </Button>
              </Link>
              <Link to="/hr/employees/list">
                <Button
                  className="w-full justify-start bg-transparent text-[#001f3f] font-semibold hover:text-[#ff6600]"
                  variant="outline"
                >
                  <ClipboardList className="w-4 h-4 mr-2 text-[#ff6600]" />
                  Dossiers employés
                </Button>
              </Link>
              <Link to="/settings/workstations/list">
                <Button
                  className="w-full justify-start bg-transparent text-[#001f3f] font-semibold hover:text-[#ff6600]"
                  variant="outline"
                >
                  <Briefcase className="w-4 h-4 mr-2 text-[#ff6600]" />
                  Gérer les postes
                </Button>
              </Link>
              <Link to="/settings/departments/list">
                <Button
                  className="w-full justify-start bg-transparent text-[#001f3f] font-semibold hover:text-[#ff6600]"
                  variant="outline"
                >
                  <FileArchive className="w-4 h-4 mr-2 text-[#ff6600]" />
                  Documents administratifs
                </Button>
              </Link>
              <Button
                className="w-full justify-start bg-transparent text-[#001f3f] font-semibold hover:text-[#ff6600]"
                variant="outline"
              >
                <Shield className="w-4 h-4 mr-2 text-[#ff6600]" />
                Inventaire matériel
              </Button>
              <Button
                className="w-full justify-start bg-transparent text-[#001f3f] font-semibold hover:text-[#ff6600]"
                variant="outline"
              >
                <KeyRound className="w-4 h-4 mr-2 text-[#ff6600]" />
                Gestion des accès
              </Button>
            </CardContent>
          </Card>
        </div>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Alertes & échéances</CardTitle>
            <CardDescription>
              Sanctions, renouvellements, congés à venir
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Aucune alerte disponible pour le moment — ce module n'est pas
              encore connecté au backend.
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
