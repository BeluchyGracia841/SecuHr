import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { getEmployees } from "@/service/employe-service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown, Download, Plus } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { allowed, IfCanOpen } from "@/lib/allowed"

interface Employee {
  emp_code: string;
  emp_firstname: string;
  emp_lastname: string;
  emp_sex: string;
  emp_location?: string;
  emp_bloodg: string;
  emp_hiring_date: string;
  emp_status: string;
}

const SEARCH_FIELDS = [
  { value: "emp_firstname", label: "Prénom" },
  { value: "emp_lastname", label: "Nom" },
  { value: "emp_sex", label: "Sexe" },
  { value: "emp_location", label: "Lieu de résidence" },
  { value: "emp_bloodg", label: "Groupe Sanguin" },
  { value: "emp_hiring_date", label: "Date d'emploi" },
  { value: "emp_status", label: "Statut" },
];

const OPERATORS = {
  date: ["avant", "après", "entre", "égal à"],
  character: ["égal à", "contient"],
  number: ["égal à", "plus grand que", "plus petit que"],
  select: ["égal à"],
};

// const DEFAULT_EMPLOYEES: Employee[] = [
//   {
//     emp_code: "EMP001",
//     emp_firstname: "Jean",
//     emp_lastname: "Dupont",
//     emp_sex: "Masculin",
//     emp_location: "Paris",
//     emp_bloodg: "A+",
//     emp_hiring_date: "2020-01-15",
//     emp_status: "Actif",
//   },
//   {
//     emp_code: "EMP002",
//     emp_firstname: "Marie",
//     emp_lastname: "Martin",
//     emp_sex: "Féminin",
//     emp_location: "Lyon",
//     emp_bloodg: "O+",
//     emp_hiring_date: "2019-06-20",
//     emp_status: "Actif",
//   },
//   {
//     emp_code: "EMP003",
//     emp_firstname: "Pierre",
//     emp_lastname: "Bernard",
//     emp_sex: "Masculin",
//     emp_location: "Marseille",
//     emp_bloodg: "B+",
//     emp_hiring_date: "2021-03-10",
//     emp_status: "Actif",
//   },
//   {
//     emp_code: "EMP004",
//     emp_firstname: "Sophie",
//     emp_lastname: "Dubois",
//     emp_sex: "Féminin",
//     emp_location: "Toulouse",
//     emp_bloodg: "AB+",
//     emp_hiring_date: "2018-11-05",
//     emp_status: "Actif",
//   },
//   {
//     emp_code: "EMP005",
//     emp_firstname: "Luc",
//     emp_lastname: "Moreau",
//     emp_sex: "Masculin",
//     emp_location: "Nice",
//     emp_bloodg: "A-",
//     emp_hiring_date: "2022-02-28",
//     emp_status: "Actif",
//   },
//   {
//     emp_code: "EMP006",
//     emp_firstname: "Claire",
//     emp_lastname: "Simon",
//     emp_sex: "Féminin",
//     emp_location: "Nantes",
//     emp_bloodg: "O-",
//     emp_hiring_date: "2017-09-12",
//     emp_status: "Inactif",
//   },
//   {
//     emp_code: "EMP007",
//     emp_firstname: "Thomas",
//     emp_lastname: "Laurent",
//     emp_sex: "Masculin",
//     emp_location: "Strasbourg",
//     emp_bloodg: "B-",
//     emp_hiring_date: "2020-07-22",
//     emp_status: "Actif",
//   },
//   {
//     emp_code: "EMP008",
//     emp_firstname: "Emma",
//     emp_lastname: "Michel",
//     emp_sex: "Féminin",
//     emp_location: "Bordeaux",
//     emp_bloodg: "AB-",
//     emp_hiring_date: "2021-12-01",
//     emp_status: "Actif",
//   },
// ];

export default function EmployeeListPage() {
  const { t } = useTranslation(["hrEmployees", "common"]);
  const navigate = useNavigate();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [filteredEmployees, setFilteredEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [andOr] = useState("et");

  useEffect(() => {
    getEmployees()
      .then((data) => {
        setEmployees(data);
        setFilteredEmployees(data);
      })
      .catch((err) => console.error("Erreur chargement employés:", err))
      .finally(() => setLoading(false));
  }, []);

  const [searchField1, setSearchField1] = useState("emp_firstname");
  const [operator1, setOperator1] = useState("égal à");
  const [searchValue1, setSearchValue1] = useState("");
  const [logic1, setLogic1] = useState<"et" | "ou">("et");
  const [searchValue2, setSearchValue2] = useState("");

  const [groupLogic, setGroupLogic] = useState<"et" | "ou">("et");

  const [searchField2, setSearchField2] = useState("emp_lastname");
  const [operator2, setOperator2] = useState("égal à");
  const [searchValue3, setSearchValue3] = useState("");
  const [logic2, setLogic2] = useState<"et" | "ou">("et");
  const [searchValue4, setSearchValue4] = useState("");

  const getOperatorsForField = (field: string) => {
    if (field === "emp_hiring_date") return OPERATORS.date;
    if (
      field === "emp_firstname" ||
      field === "emp_lastname" ||
      field === "emp_location"
    )
      return OPERATORS.character;
    if (field === "emp_sex" || field === "emp_status") return OPERATORS.select;
    return OPERATORS.select;
  };

  const performSearch = () => {
    let results = [...employees];

    if (searchValue1) {
      results = results.filter((emp) => {
        const fieldValue = String(
          emp[searchField1 as keyof Employee] || "",
        ).toLowerCase();
        const searchVal = searchValue1.toLowerCase();

        switch (operator1) {
          case "contient":
            return fieldValue.includes(searchVal);
          case "égal à":
            return fieldValue === searchVal;
          case "avant":
            return new Date(emp.emp_hiring_date) < new Date(searchVal);
          case "après":
            return new Date(emp.emp_hiring_date) > new Date(searchVal);
          default:
            return true;
        }
      });
    }

    if (searchValue2) {
      const secondResults = employees.filter((emp) => {
        const fieldValue = String(
          emp[searchField2 as keyof Employee] || "",
        ).toLowerCase();
        const searchVal = searchValue2.toLowerCase();

        switch (operator2) {
          case "contient":
            return fieldValue.includes(searchVal);
          case "égal à":
            return fieldValue === searchVal;
          case "avant":
            return new Date(emp.emp_hiring_date) < new Date(searchVal);
          case "après":
            return new Date(emp.emp_hiring_date) > new Date(searchVal);
          default:
            return true;
        }
      });

      if (andOr === "et") {
        results = results.filter((emp) => secondResults.includes(emp));
      } else {
        results = [...new Set([...results, ...secondResults])];
      }
    }
    setFilteredEmployees(results);
  };

  const downloadAsExcel = () => {
    const headers = [
      t("Code"),
      t("Prénom"),
      t("Nom"),
      t("Sexe"),
      t("Groupe Sanguin"),
      t("Date d'emploi"),
      t("Statut"),
    ];
    const rows = filteredEmployees.map((emp) => [
      emp.emp_code,
      emp.emp_firstname,
      emp.emp_lastname,
      emp.emp_sex,
      emp.emp_bloodg,
      emp.emp_hiring_date,
      emp.emp_status,
    ]);

    const csv = [headers, ...rows].map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "employees.csv";
    a.click();
  };

  const handleDeleteEmployee = (empCode: string) => {
    if (
      confirm(
        t("Êtes-vous sûr de vouloir supprimer l'employé {{empCode}} ?", {
          empCode,
        }),
      )
    ) {
      const updatedEmployees = employees.filter(
        (emp) => emp.emp_code !== empCode,
      );
      setEmployees(updatedEmployees);
      setFilteredEmployees(
        updatedEmployees.filter((emp) =>
          filteredEmployees.some((fe) => fe.emp_code === emp.emp_code),
        ),
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f5f5] p-8">
      <div className="max-w-full">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#111827] mb-2">
            {t("Liste des Employés")}
          </h1>
          <p className="text-gray-600">{t("Gérez tous les employés de l'agence")}</p>
        </div>

        <Card className="p-6 mb-6 border-gray-300">
          <div className="space-y-4">
            {/* GROUP 1 */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
              {/* Par */}
              <Select value={searchField1} onValueChange={setSearchField1}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SEARCH_FIELDS.map((f) => (
                    <SelectItem key={f.value} value={f.value}>
                      {t(f.label)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Critère 1 */}
              <Select value={operator1} onValueChange={setOperator1}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {getOperatorsForField(searchField1).map((op) => (
                    <SelectItem key={op} value={op}>
                      {t(op)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Recherche 1 */}
              <Input
                value={searchValue1}
                onChange={(e) => setSearchValue1(e.target.value)}
                placeholder={t("Recherche 1")}
              />

              {/* Et / Ou (Radio) */}
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-1">
                  <input
                    type="radio"
                    checked={logic1 === "et"}
                    onChange={() => setLogic1("et")}
                  />
                  {t("Et")}
                </label>
                <label className="flex items-center gap-1">
                  <input
                    type="radio"
                    checked={logic1 === "ou"}
                    onChange={() => setLogic1("ou")}
                  />
                  {t("Ou")}
                </label>
              </div>

              {/* Recherche 2 */}
              <Input
                value={searchValue2}
                onChange={(e) => setSearchValue2(e.target.value)}
                placeholder={t("Recherche 2")}
              />
            </div>

            {/* GROUP LOGIC */}
            <div className="flex justify-center py-4">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  checked={groupLogic === "et"}
                  onChange={() => setGroupLogic("et")}
                />
                {t("Et")}
              </label>

              <label className="flex items-center gap-2 ml-6">
                <input
                  type="radio"
                  checked={groupLogic === "ou"}
                  onChange={() => setGroupLogic("ou")}
                />
                {t("Ou")}
              </label>
            </div>

            {/* GROUP 2 */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
              <Select value={searchField2} onValueChange={setSearchField2}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SEARCH_FIELDS.map((f) => (
                    <SelectItem key={f.value} value={f.value}>
                      {t(f.label)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={operator2} onValueChange={setOperator2}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {getOperatorsForField(searchField2).map((op) => (
                    <SelectItem key={op} value={op}>
                      {t(op)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Input
                value={searchValue3}
                onChange={(e) => setSearchValue3(e.target.value)}
                placeholder={t("Recherche 3")}
              />

              <div className="flex items-center gap-4">
                <label className="flex items-center gap-1">
                  <input
                    type="radio"
                    checked={logic2 === "et"}
                    onChange={() => setLogic2("et")}
                  />
                  {t("Et")}
                </label>
                <label className="flex items-center gap-1">
                  <input
                    type="radio"
                    checked={logic2 === "ou"}
                    onChange={() => setLogic2("ou")}
                  />
                  {t("Ou")}
                </label>
              </div>

              <Input
                value={searchValue4}
                onChange={(e) => setSearchValue4(e.target.value)}
                placeholder={t("Recherche 4")}
              />
            </div>

            <div className="flex gap-2 justify-end pt-4">
              <Button
                onClick={performSearch}
                className="bg-[#ff6600] hover:bg-[#e55a00] text-white"
              >
                {t("Recherche")}
              </Button>
            </div>
          </div>
        </Card>

        <Card className="border-gray-300">
          <div className="p-6">
            <div className="flex flex-wrap gap-3 justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-[#111827]">
                {t("Employés trouvés: {{count}}", { count: filteredEmployees.length })}
              </h2>
              <div className="flex gap-2">
                <Button
                  onClick={downloadAsExcel}
                  disabled={filteredEmployees.length === 0}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  <Download className="w-4 h-4 mr-2" />
                  {t("Téléchargement")}
                </Button>
                <IfCanOpen path="/hr/employees/new">
                  <Link to="/hr/employees/new">
                    <Button className="bg-[#ff6600] hover:bg-[#e55a00] text-white">
                      <Plus className="w-4 h-4 mr-2" />
                      {t("Nouveau")}
                    </Button>
                  </Link>
                </IfCanOpen>
                <Button
                  onClick={() => navigate(-1)}
                  variant="outline"
                  className="text-[#111827]"
                >
                  {t("Sortie")}
                </Button>
              </div>
            </div>

            <div className="overflow-x-auto">
              {loading && (
                <p className="text-gray-500 py-8 text-center">
                  {t("Chargement des employés...")}
                </p>
              )}
              <Table>
                <TableHeader>
                  <TableRow className="bg-[#f0f0f0]">
                    <TableHead className="text-[#111827] font-semibold">
                      {t("Code")}
                    </TableHead>
                    <TableHead className="text-[#111827] font-semibold">
                      {t("Prénom")}
                    </TableHead>
                    <TableHead className="text-[#111827] font-semibold">
                      {t("Nom")}
                    </TableHead>
                    <TableHead className="text-[#111827] font-semibold">
                      {t("Sexe")}
                    </TableHead>
                    <TableHead className="text-[#111827] font-semibold">
                      {t("Groupe Sanguin")}
                    </TableHead>
                    <TableHead className="text-[#111827] font-semibold">
                      {t("Date d'emploi")}
                    </TableHead>
                    <TableHead className="text-[#111827] font-semibold">
                      {t("Statut")}
                    </TableHead>
                    <TableHead className="text-[#111827] font-semibold">
                      {t("Actions")}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEmployees.map((emp) => (
                    <TableRow key={emp.emp_code} className="hover:bg-gray-100">
                      <TableCell className="font-medium">
                        {emp.emp_code}
                      </TableCell>
                      <TableCell>{emp.emp_firstname}</TableCell>
                      <TableCell>{emp.emp_lastname}</TableCell>
                      <TableCell>{emp.emp_sex}</TableCell>
                      <TableCell>{emp.emp_bloodg}</TableCell>
                      <TableCell>{emp.emp_hiring_date?.slice(0, 10).split("-").reverse().join("/")}</TableCell>
                      <TableCell>
                        <span
                          className={`px-2 py-1 rounded text-white text-sm ${
                            emp.emp_status === "Actif"
                              ? "bg-green-600"
                              : "bg-red-600"
                          }`}
                        >
                          {emp.emp_status}
                        </span>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <ChevronDown className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                              <Link to={`/hr/employees/${emp.emp_code}`}>
                                {t("Affiche")}
                              </Link>
                            </DropdownMenuItem>
                            <IfCanOpen path="/hr/employees/modify">
                              <DropdownMenuItem asChild>
                                <Link to={`/hr/employees/modify/${emp.emp_code}`}>
                                  {t("Modifie")}
                                </Link>
                              </DropdownMenuItem>
                            </IfCanOpen>
                            {allowed("superAdminOnly") && (
                              <DropdownMenuItem
                                className="text-red-600 focus:text-red-600"
                                onClick={() => handleDeleteEmployee(emp.emp_code)}
                              >
                                {t("Supprime")}
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
