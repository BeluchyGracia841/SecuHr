"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Download, Plus, Eye, Edit3 } from "lucide-react"
import { getReferences, type Reference } from "@/service/reference-service"
import { IfCanOpen } from "@/lib/allowed"

const SEARCH_FIELDS = [
  { value: "referent", label: "Référent" },
  { value: "role", label: "Fonction" },
  { value: "employer", label: "Employeur" },
  { value: "phone", label: "Téléphone" },
  { value: "email", label: "Email" },
  { value: "address", label: "Adresse" },
] as const

const OPERATORS = [
  { value: "equals", label: "égal à" },
  { value: "contains", label: "contient" },
] as const

type SearchField = typeof SEARCH_FIELDS[number]["value"]
type Operator = typeof OPERATORS[number]["value"]
type Logic = "and" | "or"

interface SearchFilter {
  field: SearchField
  operator: Operator
  search1: string
  search2: string
  logic: Logic
}

const getFieldValue = (ref: Reference, field: SearchField): string => {
  const map: Record<SearchField, string> = {
    referent: ref.referent,
    role: ref.role,
    employer: ref.employer,
    phone: ref.phone,
    email: ref.email,
    address: ref.address,
  }
  return map[field] || ""
}

const compareValue = (value: string, search: string, operator: Operator): boolean => {
  if (!search) return true
  const lowerValue = value.toLowerCase()
  const lowerSearch = search.toLowerCase()
  
  switch (operator) {
    case "equals":
      return lowerValue === lowerSearch
    case "contains":
      return lowerValue.includes(lowerSearch)
    default:
      return true
  }
}

const filterReferences = (
  references: Reference[],
  filter1: SearchFilter,
  filter2: SearchFilter,
  groupLogic: Logic
): Reference[] => {
  return references.filter((ref) => {
    const v1 = getFieldValue(ref, filter1.field)
    const r1 = compareValue(v1, filter1.search1, filter1.operator)
    const r2 = compareValue(v1, filter1.search2, filter1.operator)
    const group1 = filter1.logic === "and" ? r1 && r2 : r1 || r2

    const v2 = getFieldValue(ref, filter2.field)
    const r3 = compareValue(v2, filter2.search1, filter2.operator)
    const r4 = compareValue(v2, filter2.search2, filter2.operator)
    const group2 = filter2.logic === "and" ? r3 && r4 : r3 || r4

    return groupLogic === "and" ? group1 && group2 : group1 || group2
  })
}

const generateCSV = (references: Reference[]): string => {
  const headers = ["Référent", "Fonction", "Employeur", "Téléphone", "Email", "Adresse"]
  const rows = references.map((ref) => [
    ref.referent,
    ref.role,
    ref.employer,
    ref.phone,
    ref.email,
    ref.address,
  ])
  return [headers, ...rows].map((r) => r.join(",")).join("\n")
}

export default function ReferenceListPage() {
  const navigate = useNavigate()

  const [references, setReferences] = useState<Reference[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [filter1, setFilter1] = useState<SearchFilter>({
    field: "referent",
    operator: "equals",
    search1: "",
    search2: "",
    logic: "and",
  })

  const [filter2, setFilter2] = useState<SearchFilter>({
    field: "referent",
    operator: "equals",
    search1: "",
    search2: "",
    logic: "and",
  })

  const [groupLogic, setGroupLogic] = useState<Logic>("and")

  // Fetch references from API
  useEffect(() => {
    const fetchReferences = async () => {
      try {
        const data = await getReferences()
        setReferences(data)
      } catch (err) {
        setError("Erreur lors du chargement des référents")
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchReferences()
  }, [])

  // Memoized filtered results
  const filteredReferences = useMemo(
    () => filterReferences(references, filter1, filter2, groupLogic),
    [references, filter1, filter2, groupLogic]
  )

  // Memoized CSV generation
  const csvBlob = useMemo(() => {
    const csv = generateCSV(filteredReferences)
    return new Blob([csv], { type: "text/csv" })
  }, [filteredReferences])

  const handleDownload = useCallback(() => {
    const url = window.URL.createObjectURL(csvBlob)
    const a = document.createElement("a")
    a.href = url
    a.download = "referents_externes.csv"
    a.click()
    window.URL.revokeObjectURL(url)
  }, [csvBlob])

  const updateFilter1 = useCallback((updates: Partial<SearchFilter>) => {
    setFilter1((prev) => ({ ...prev, ...updates }))
  }, [])

  const updateFilter2 = useCallback((updates: Partial<SearchFilter>) => {
    setFilter2((prev) => ({ ...prev, ...updates }))
  }, [])

  return (

    <div className="min-h-screen bg-background">

      <div className="max-w-7xl mx-auto p-6">

        <div className="bg-white rounded-lg shadow-sm border p-6">

          <div className="flex justify-between mb-6">

            <h1 className="text-2xl font-bold text-[#111827]">
              Référents Externes
            </h1>

            <div className="flex gap-2">

              <Button
                onClick={handleDownload}
                variant="outline"
                className="text-[#ff6600] border-[#ff6600]"
              >
                <Download className="w-4 h-4 mr-2" />
                Téléchargement
              </Button>

              <IfCanOpen path="/hr/references/new">
                <Button
                  onClick={() => navigate("/hr/references/new")}
                  className="bg-[#ff6600] text-white"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Nouveau
                </Button>
              </IfCanOpen>

              <Button
                onClick={() => navigate(-1)}
                variant="outline"
              >
                Sortie
              </Button>

            </div>
          </div>

          {/* FILTER */}

          <div className="space-y-4 p-4 bg-gray-50 border rounded mb-6">

            {/* GROUP 1 */}

            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">

              <Select value={filter1.field} onValueChange={(v) => updateFilter1({ field: v as SearchField })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SEARCH_FIELDS.map((f) => (
                    <SelectItem key={f.value} value={f.value}>
                      {f.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={filter1.operator} onValueChange={(v) => updateFilter1({ operator: v as Operator })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {OPERATORS.map((op) => (
                    <SelectItem key={op.value} value={op.value}>
                      {op.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Input
                placeholder="Recherche 1"
                value={filter1.search1}
                onChange={(e) => updateFilter1({ search1: e.target.value })}
              />

              <div className="flex gap-3">
                <label>
                  <input type="radio" checked={filter1.logic === "and"} onChange={() => updateFilter1({ logic: "and" })} /> Et
                </label>
                <label>
                  <input type="radio" checked={filter1.logic === "or"} onChange={() => updateFilter1({ logic: "or" })} /> Ou
                </label>
              </div>

              <Input
                placeholder="Recherche 2"
                value={filter1.search2}
                onChange={(e) => updateFilter1({ search2: e.target.value })}
              />

            </div>

            {/* GROUP LOGIC */}

            <div className="flex justify-center gap-6">

              <label>
                <input type="radio" checked={groupLogic === "and"} onChange={() => setGroupLogic("and")} /> Et
              </label>

              <label>
                <input type="radio" checked={groupLogic === "or"} onChange={() => setGroupLogic("or")} /> Ou
              </label>

            </div>

            {/* GROUP 2 */}

            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">

              <Select value={filter2.field} onValueChange={(v) => updateFilter2({ field: v as SearchField })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SEARCH_FIELDS.map((f) => (
                    <SelectItem key={f.value} value={f.value}>
                      {f.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={filter2.operator} onValueChange={(v) => updateFilter2({ operator: v as Operator })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {OPERATORS.map((op) => (
                    <SelectItem key={op.value} value={op.value}>
                      {op.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Input
                placeholder="Recherche 3"
                value={filter2.search1}
                onChange={(e) => updateFilter2({ search1: e.target.value })}
              />

              <div className="flex gap-3">
                <label>
                  <input type="radio" checked={filter2.logic === "and"} onChange={() => updateFilter2({ logic: "and" })} /> Et
                </label>
                <label>
                  <input type="radio" checked={filter2.logic === "or"} onChange={() => updateFilter2({ logic: "or" })} /> Ou
                </label>
              </div>

              <Input
                placeholder="Recherche 4"
                value={filter2.search2}
                onChange={(e) => updateFilter2({ search2: e.target.value })}
              />

            </div>

          </div>

          {/* TABLE */}

          {loading ? (
            <div className="text-center py-8">Chargement...</div>
          ) : error ? (
            <div className="text-center py-8 text-red-500">{error}</div>
          ) : filteredReferences.length === 0 ? (
            <div className="text-center py-8 text-gray-500">Aucun référent trouvé</div>
          ) : (
            <Table>

            <TableHeader className="bg-[#111827]">

              <TableRow>

                <TableHead className="text-white">Référent</TableHead>
                <TableHead className="text-white">Fonction</TableHead>
                <TableHead className="text-white">Employeur</TableHead>
                <TableHead className="text-white">Téléphone</TableHead>
                <TableHead className="text-white">Email</TableHead>
                <TableHead className="text-white">Adresse</TableHead>
                <TableHead className="text-white text-right">Actions</TableHead>

              </TableRow>

            </TableHeader>

            <TableBody>

              {filteredReferences.map((ref) => (

                <TableRow key={ref.id}>

                  <TableCell>{ref.referent}</TableCell>
                  <TableCell>{ref.role}</TableCell>
                  <TableCell>{ref.employer}</TableCell>
                  <TableCell>{ref.phone}</TableCell>
                  <TableCell>{ref.email}</TableCell>
                  <TableCell>{ref.address}</TableCell>

                  <TableCell className="text-right space-x-2">

                    <Button
                      onClick={() => navigate(`/hr/references/${ref.id}`)}
                      variant="ghost"
                      size="sm"
                    >
                      <Eye className="w-4 h-4" />
                    </Button>

                    <IfCanOpen path="/hr/references/modify">
                      <Button
                        onClick={() => navigate(`/hr/references/modify/${ref.id}`)}
                        variant="ghost"
                        size="sm"
                      >
                        <Edit3 className="w-4 h-4" />
                      </Button>
                    </IfCanOpen>

                  </TableCell>

                </TableRow>

              ))}

            </TableBody>

          </Table>
          )}

          <div className="mt-4 text-sm text-gray-600">
            {filteredReferences.length} référent(s) trouvé(s)
          </div>

        </div>

      </div>

    </div>
  )
}
