import { useMemo, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"
import type { StatusSummary } from "@/types/inventory"

const CATEGORY_OPTIONS = ["", "Arme à feu", "Munition", "Équipement", "Véhicule", "Autres matériels"]
const SEARCH_FIELDS = ["Date", "Description", "Etat actuel", "Quantité"]
const CRITERIA_OPTIONS = ["égal à", "contient", "plus grand que", "plus petit que", "entre"]

const STATUS_SUMMARY_ROWS: StatusSummary[] = [
  {
    ss_code: 1,
    ss_date: "2026-05-30",
    ss_category: "Équipement",
    ss_description: "Tablette de terrain retournée en bon état",
    ss_current_state: "Bon",
    ss_qty: 10,
  },
  {
    ss_code: 2,
    ss_date: "2026-05-28",
    ss_category: "Véhicule",
    ss_description: "SUV AWD - statut inspecté après mission",
    ss_current_state: "Acceptable",
    ss_qty: 2,
  },
  {
    ss_code: 3,
    ss_date: "2026-05-27",
    ss_category: "Arme à feu",
    ss_description: "Fusil de précision passé en inspection",
    ss_current_state: "Excellent",
    ss_qty: 1,
  },
]

export default function StatusSummaryListPage() {
  const navigate = useNavigate()
  const [category, setCategory] = useState<string>("")
  const [searchField, setSearchField] = useState<string>(SEARCH_FIELDS[0])
  const [criteria1, setCriteria1] = useState<string>(CRITERIA_OPTIONS[0])
  const [criteria2, setCriteria2] = useState<string>(CRITERIA_OPTIONS[0])
  const [search1, setSearch1] = useState<string>("")
  const [search2, setSearch2] = useState<string>("")
  const [operator, setOperator] = useState<"ET" | "OU">("ET")

  const filteredRows = useMemo(() => {
    return STATUS_SUMMARY_ROWS.filter((row) => {
      if (category && row.ss_category !== category) {
        return false
      }

      const rowValue = String(
        searchField === "Date"
          ? row.ss_date
          : searchField === "Description"
          ? row.ss_description
          : searchField === "Etat actuel"
          ? row.ss_current_state
          : row.ss_qty
      )

      const matchesCriteria = (criteria: string, value: string) => {
        if (!value) return true
        if (criteria === "égal à") return rowValue === value
        if (criteria === "contient") return rowValue.toLowerCase().includes(value.toLowerCase())
        if (criteria === "plus grand que") return Number(rowValue) > Number(value)
        if (criteria === "plus petit que") return Number(rowValue) < Number(value)
        if (criteria === "entre") {
          const [from, to] = value.split(";")
          return from && to ? rowValue >= from && rowValue <= to : rowValue === value
        }
        return true
      }

      const firstMatch = matchesCriteria(criteria1, search1)
      const secondMatch = matchesCriteria(criteria2, search2)

      return operator === "ET" ? firstMatch && secondMatch : firstMatch || secondMatch
    })
  }, [category, searchField, criteria1, criteria2, search1, search2, operator])

  const resetFilters = () => {
    setCategory("")
    setSearchField(SEARCH_FIELDS[0])
    setCriteria1(CRITERIA_OPTIONS[0])
    setCriteria2(CRITERIA_OPTIONS[0])
    setSearch1("")
    setSearch2("")
    setOperator("ET")
  }

  const exportToCSV = () => {
    const headers = ["Catégorie", "Date", "Description", "Etat actuel", "Quantité"]
    const rows = filteredRows.map((row) => [row.ss_category, row.ss_date, row.ss_description, row.ss_current_state, String(row.ss_qty)])

    const csvContent = [headers, ...rows].map((line) => line.join(",")).join("\n")
    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `rapport_statuts_${new Date().toISOString().split("T")[0]}.csv`
    a.click()
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold">Log des statuts</h1>
        <p className="text-gray-600 max-w-2xl">
          Filtrez les mises à jour d'état et visualisez les quantités et descriptions des matériels suivis.
        </p>
      </div>

      <Card className="p-6">
        <div className="grid gap-4 md:grid-cols-5">
          <div className="space-y-2">
            <label className="text-sm font-medium">Catégorie</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded border border-slate-300 px-3 py-2"
            >
              {CATEGORY_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option || "Toutes catégories"}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Par</label>
            <select
              value={searchField}
              onChange={(e) => setSearchField(e.target.value)}
              className="w-full rounded border border-slate-300 px-3 py-2"
            >
              {SEARCH_FIELDS.map((field) => (
                <option key={field} value={field}>
                  {field}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Critère 1</label>
            <select
              value={criteria1}
              onChange={(e) => setCriteria1(e.target.value)}
              className="w-full rounded border border-slate-300 px-3 py-2"
            >
              {CRITERIA_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Recherche 1</label>
            <input
              value={search1}
              onChange={(e) => setSearch1(e.target.value)}
              className="w-full rounded border border-slate-300 px-3 py-2"
              placeholder="Valeur"
            />
          </div>
          <div className="flex items-end gap-2">
            <Button onClick={() => setOperator(operator === "ET" ? "OU" : "ET")}>{operator}</Button>
            <Button variant="outline" onClick={resetFilters}>
              Réinitialiser
            </Button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-4 mt-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Critère 2</label>
            <select
              value={criteria2}
              onChange={(e) => setCriteria2(e.target.value)}
              className="w-full rounded border border-slate-300 px-3 py-2"
            >
              {CRITERIA_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2 col-span-2">
            <label className="text-sm font-medium">Recherche 2</label>
            <input
              value={search2}
              onChange={(e) => setSearch2(e.target.value)}
              className="w-full rounded border border-slate-300 px-3 py-2"
              placeholder="Valeur"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Actions</label>
            <div className="flex flex-wrap gap-2">
              <Button asChild>
                <Link to="/inventory/stock-out/new">Nouveau</Link>
              </Button>
              <Button variant="outline" onClick={exportToCSV}>
                <Download className="h-4 w-4 mr-2" />
                Téléchargement
              </Button>
              <Button variant="outline" onClick={() => navigate(-1)}>
                Sortie
              </Button>
            </div>
          </div>
        </div>
      </Card>

      <Card className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-slate-700">
            <tr>
              <th className="px-4 py-3">Catégorie</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Description</th>
              <th className="px-4 py-3">No. Série</th>
              <th className="px-4 py-3">Condition</th>
              <th className="px-4 py-3">Raison</th>
              <th className="px-4 py-3">Quantité</th>
              <th className="px-4 py-3">Bénéficiaire</th>
              <th className="px-4 py-3">Nom Bénéficiaire</th>
              <th className="px-4 py-3">Affiche</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white">
            {filteredRows.length > 0 ? (
              filteredRows.map((row) => (
                <tr key={row.id}>
                  <td className="px-4 py-3">{row.category}</td>
                  <td className="px-4 py-3">{row.date}</td>
                  <td className="px-4 py-3">{row.description}</td>
                  <td className="px-4 py-3">{row.serial || "-"}</td>
                  <td className="px-4 py-3">{row.condition}</td>
                  <td className="px-4 py-3">{row.reason}</td>
                  <td className="px-4 py-3">{row.qty}</td>
                  <td className="px-4 py-3">{row.beneficiary}</td>
                  <td className="px-4 py-3">{row.beneficiaryName}</td>
                  <td className="px-4 py-3">
                    <Button size="sm" variant="outline" asChild>
                      <Link to={`/inventory/stock-out/${row.id}`}>Affiche</Link>
                    </Button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td className="px-4 py-6 text-center text-slate-500" colSpan={10}>
                  Aucune sortie ne correspond aux critères.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  )
}
