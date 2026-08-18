"use client"

import { useState, useEffect } from "react"
import { Link } from "react-router-dom"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { MoreVertical, MapPin, Download, Loader2 } from "lucide-react"
import { getWorkStations, type WorkStation } from "@/service/workstation-service"

export default function WorkStationListPage() {
  const [loading, setLoading] = useState(true)
  const [workStations, setWorkStations] = useState<WorkStation[]>([])

  const [criteria1, setCriteria1] = useState({
    field: "sname",
    operator: "contains",
    value: "",
  })

  const [criteria2, setCriteria2] = useState({
    field: "saddress",
    operator: "contains",
    value: "",
  })

  const [logicalOperator, setLogicalOperator] = useState<"and" | "or">("and")

  // Fetch workstations from API
  useEffect(() => {
    const fetchWorkStations = async () => {
      try {
        const data = await getWorkStations()
        setWorkStations(data)
      } catch (error) {
        console.error("Erreur lors du chargement des postes de travail:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchWorkStations()
  }, [])

  const fieldLabels: Record<string, string> = {
    sname: "Poste de travail",
    scontactName: "Contact",
    scontactPhone: "Téléphone",
    scontactEmail: "Email contact",
    saddress: "Adresse",
    sopenDate: "Date d'ouverture",
    closureDate: "Date de fermeture",
  }

  const operators: Record<string, string> = {
    contains: "contient",
    equals: "égal à",
    before: "avant",
    after: "après",
    between: "entre",
  }

  const fieldOperators: Record<string, string[]> = {
    sname: ["contains", "equals"],
    scontactName: ["contains", "equals"],
    scontactPhone: ["contains", "equals"],
    scontactEmail: ["contains", "equals"],
    saddress: ["contains", "equals"],
    sopenDate: ["before", "after", "between", "equals"],
    closureDate: ["before", "after", "between", "equals"],
  }

  const applyFilter = (station: any, criteria: any): boolean => {
    const value = station[criteria.field]?.toString().toLowerCase() || ""
    const searchValue = criteria.value.toLowerCase()

    switch (criteria.operator) {
      case "contains":
        return value.includes(searchValue)
      case "equals":
        return value === searchValue
      case "before":
        return new Date(value) < new Date(criteria.value)
      case "after":
        return new Date(value) > new Date(criteria.value)
      default:
        return true
    }
  }

  const filteredStations = workStations.filter((station) => {
    const filter1 = applyFilter(station, criteria1)
    const filter2 = applyFilter(station, criteria2)

    if (logicalOperator === "and") {
      return filter1 && filter2
    } else {
      return filter1 || filter2
    }
  })

  const handleSearch = () => {
    // Search is applied in real-time via filter
    console.log("Searching with criteria:", criteria1, criteria2, logicalOperator)
  }

  const downloadExcel = () => {
    const headers = ["Code", "Nom", "Contact", "Titre", "Téléphone", "Email", "Adresse", "Statut"]
    const rows = filteredStations.map((s) => [
      s.scode,
      s.sname,
      s.scontactName,
      s.scontactTitle,
      s.scontactPhone,
      s.scontactEmail,
      s.saddress ?? s.address?.completeAddress ?? "",
      s.status,
    ])

    let csvContent = headers.join(",") + "\n"
    rows.forEach((row) => {
      csvContent += row.map((cell) => `"${cell}"`).join(",") + "\n"
    })

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `postes_travail_${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="container mx-auto px-6 py-8">
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-semibold text-[#001f3f]">
                Liste des Postes de Travail ({filteredStations.length})
              </h2>
              <Link to="/settings/workstations/new">
                <Button className="bg-[#ff6600] hover:bg-[#e55a00] text-white">
                  <MapPin className="w-4 h-4 mr-2" />
                  Nouveau
                </Button>
              </Link>
            </div>

            <div className="space-y-4 mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <h3 className="text-sm font-semibold text-[#001f3f]">Recherche Avancée</h3>

              {/* Criteria 1 */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-[#001f3f]">Critère 1</label>
                <div className="grid grid-cols-4 gap-2">
                  <select
                    value={criteria1.field}
                    onChange={(e) => setCriteria1({ ...criteria1, field: e.target.value, operator: "contains" })}
                    className="px-2 py-2 border border-gray-300 rounded text-sm"
                  >
                    {Object.entries(fieldLabels).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>

                  <select
                    value={criteria1.operator}
                    onChange={(e) => setCriteria1({ ...criteria1, operator: e.target.value })}
                    className="px-2 py-2 border border-gray-300 rounded text-sm"
                  >
                    {fieldOperators[criteria1.field]?.map((op) => (
                      <option key={op} value={op}>
                        {operators[op]}
                      </option>
                    ))}
                  </select>

                  <Input
                    placeholder="Valeur de recherche"
                    value={criteria1.value}
                    onChange={(e) => setCriteria1({ ...criteria1, value: e.target.value })}
                    className="text-sm"
                  />
                </div>
              </div>

              {/* Logical Operator */}
              <div className="flex items-center gap-2">
                <select
                  value={logicalOperator}
                  onChange={(e) => setLogicalOperator(e.target.value as "and" | "or")}
                  className="px-2 py-1 border border-gray-300 rounded text-sm font-medium"
                >
                  <option value="and">Et</option>
                  <option value="or">Ou</option>
                </select>
              </div>

              {/* Criteria 2 */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-[#001f3f]">Critère 2</label>
                <div className="grid grid-cols-4 gap-2">
                  <select
                    value={criteria2.field}
                    onChange={(e) => setCriteria2({ ...criteria2, field: e.target.value, operator: "contains" })}
                    className="px-2 py-2 border border-gray-300 rounded text-sm"
                  >
                    {Object.entries(fieldLabels).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>

                  <select
                    value={criteria2.operator}
                    onChange={(e) => setCriteria2({ ...criteria2, operator: e.target.value })}
                    className="px-2 py-2 border border-gray-300 rounded text-sm"
                  >
                    {fieldOperators[criteria2.field]?.map((op) => (
                      <option key={op} value={op}>
                        {operators[op]}
                      </option>
                    ))}
                  </select>

                  <Input
                    placeholder="Valeur de recherche"
                    value={criteria2.value}
                    onChange={(e) => setCriteria2({ ...criteria2, value: e.target.value })}
                    className="text-sm"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <Button onClick={handleSearch} className="bg-[#001f3f] hover:bg-[#001a2f] text-white text-sm">
                  Recherche
                </Button>
                <Button
                  onClick={downloadExcel}
                  variant="outline"
                  className="text-[#001f3f] border-[#001f3f] text-sm bg-transparent"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Téléchargement
                </Button>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-100">
                  <TableHead className="text-[#001f3f] font-semibold">Code</TableHead>
                  <TableHead className="text-[#001f3f] font-semibold">Nom du Poste</TableHead>
                  <TableHead className="text-[#001f3f] font-semibold">Contact</TableHead>
                  <TableHead className="text-[#001f3f] font-semibold">Titre</TableHead>
                  <TableHead className="text-[#001f3f] font-semibold">Téléphone</TableHead>
                  <TableHead className="text-[#001f3f] font-semibold">Adresse</TableHead>
                  <TableHead className="text-[#001f3f] font-semibold">Statut</TableHead>
                  <TableHead className="text-[#001f3f] font-semibold">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin mx-auto text-[#001f3f]" />
                      <p className="mt-2 text-sm text-gray-500">Chargement des postes de travail...</p>
                    </TableCell>
                  </TableRow>
                ) : filteredStations.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                      Aucun poste de travail trouvé
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredStations.map((station) => (
                    <TableRow key={station.scode} className="hover:bg-gray-50">
                      <TableCell className="font-mono text-sm">{station.scode}</TableCell>
                      <TableCell className="font-medium">{station.sname}</TableCell>
                      <TableCell>{station.scontactName}</TableCell>
                      <TableCell>{station.scontactTitle}</TableCell>
                      <TableCell>{station.scontactPhone}</TableCell>
                      <TableCell>{station.saddress ?? station.address?.completeAddress ?? "—"}</TableCell>
                      <TableCell>
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium ${station.status === "Actif" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                            }`}
                        >
                          {station.status}
                        </span>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                              <Link to={`/settings/workstations/modify/${station.scode}`}>Modifie</Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                              <Link to={`/settings/workstations/modify/${station.scode}/adddress`}>Adresse</Link>
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          <div className="p-6 border-t border-gray-200 flex justify-between">
            <Link to="/dashboard">
              <Button variant="outline" className="text-[#001f3f] border-[#001f3f] bg-transparent">
                Sortie
              </Button>
            </Link>
            <span className="text-sm text-gray-600">{filteredStations.length} poste(s) trouvé(s)</span>
          </div>
        </div>
      </main>
    </div>
  )
}
