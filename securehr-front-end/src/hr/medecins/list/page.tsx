"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Download, Plus, Eye, Edit3 } from "lucide-react"
import { getDoctors, type Doctor } from "@/service/medecin-service"

const SEARCH_FIELDS = [
  { value: "name", label: "Médecin" },
  { value: "specialty", label: "Spécialité" },
  { value: "phone", label: "Téléphone" },
  { value: "email", label: "Email" },
  { value: "address", label: "Adresse" },
  { value: "patients", label: "Patient" },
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

const getFieldValue = (doc: Doctor, field: SearchField): string => {
  const map: Record<SearchField, string> = {
    name: doc.name,
    specialty: doc.specialty,
    phone: doc.phone,
    email: doc.email,
    address: doc.address,
    patients: doc.patients?.join(", ") || "",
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

const filterDoctors = (
  doctors: Doctor[],
  filter1: SearchFilter,
  filter2: SearchFilter,
  groupLogic: Logic
): Doctor[] => {
  return doctors.filter((doc) => {
    const v1 = getFieldValue(doc, filter1.field)
    const r1 = compareValue(v1, filter1.search1, filter1.operator)
    const r2 = compareValue(v1, filter1.search2, filter1.operator)
    const group1 = filter1.logic === "and" ? r1 && r2 : r1 || r2

    const v2 = getFieldValue(doc, filter2.field)
    const r3 = compareValue(v2, filter2.search1, filter2.operator)
    const r4 = compareValue(v2, filter2.search2, filter2.operator)
    const group2 = filter2.logic === "and" ? r3 && r4 : r3 || r4

    return groupLogic === "and" ? group1 && group2 : group1 || group2
  })
}

const generateCSV = (doctors: Doctor[]): string => {
  const headers = ["Médecin", "Spécialité", "Téléphone", "Email", "Adresse", "Patients"]
  const rows = doctors.map((d) => [
    d.name,
    d.specialty,
    d.phone,
    d.email,
    d.address,
    //d.patients?.join("; ") || "",
  ])
  return [headers, ...rows].map((r) => r.join(",")).join("\n")
}

export default function DoctorListPage() {
  const navigate = useNavigate()

  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [filter1, setFilter1] = useState<SearchFilter>({
    field: "name",
    operator: "contains",
    search1: "",
    search2: "",
    logic: "and",
  })

  const [filter2, setFilter2] = useState<SearchFilter>({
    field: "specialty",
    operator: "contains",
    search1: "",
    search2: "",
    logic: "and",
  })

  const [groupLogic, setGroupLogic] = useState<Logic>("and")

  // Fetch doctors from API
  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const data = await getDoctors()
        setDoctors(data)
      } catch (err) {
        setError("Erreur lors du chargement des médecins")
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchDoctors()
  }, [])

  // Memoized filtered results
  const filteredDoctors = useMemo(
    () => filterDoctors(doctors, filter1, filter2, groupLogic),
    [doctors, filter1, filter2, groupLogic]
  )

  // Memoized CSV generation
  const csvBlob = useMemo(() => {
    const csv = generateCSV(filteredDoctors)
    return new Blob([csv], { type: "text/csv" })
  }, [filteredDoctors])

  const downloadCSV = useCallback(() => {
    const url = window.URL.createObjectURL(csvBlob)
    const a = document.createElement("a")
    a.href = url
    a.download = "medecins.csv"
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

        <div className="bg-white rounded-lg shadow border p-6">

          <div className="flex justify-between mb-6">
            <h1 className="text-2xl font-bold text-[#001f3f]">Médecins de Famille</h1>

            <div className="flex gap-2">
              <Button onClick={downloadCSV} variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Téléchargement
              </Button>

              <Button
                onClick={() => navigate("/hr/medecins/new")}
                className="bg-[#ff6600]"
              >
                <Plus className="w-4 h-4 mr-2" />
                Nouveau
              </Button>

              <Button variant="outline" onClick={() => navigate(-1)}>
                Sortie
              </Button>
            </div>
          </div>

          {/* FILTER */}

          <div className="bg-gray-50 p-4 rounded border mb-6 space-y-4">

            {/* GROUP 1 */}

            <div className="grid grid-cols-5 gap-4 items-end">

              <Select value={filter1.field} onValueChange={(v) => updateFilter1({ field: v as SearchField })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {SEARCH_FIELDS.map((f) => (
                    <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={filter1.operator} onValueChange={(v) => updateFilter1({ operator: v as Operator })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {OPERATORS.map((o) => (
                    <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Input value={filter1.search1} onChange={(e) => updateFilter1({ search1: e.target.value })} placeholder="Recherche 1"/>

              <div className="flex gap-3">
                <label className="flex items-center gap-1">
                  <input type="radio" checked={filter1.logic==="and"} onChange={() => updateFilter1({ logic: "and" })} />
                  Et
                </label>

                <label className="flex items-center gap-1">
                  <input type="radio" checked={filter1.logic==="or"} onChange={() => updateFilter1({ logic: "or" })} />
                  Ou
                </label>
              </div>

              <Input value={filter1.search2} onChange={(e) => updateFilter1({ search2: e.target.value })} placeholder="Recherche 2"/>

            </div>

            {/* GROUP LOGIC */}

            <div className="flex justify-center gap-6 py-3">

              <label className="flex items-center gap-2">
                <input type="radio" checked={groupLogic==="and"} onChange={()=>setGroupLogic("and")}/>
                Et
              </label>

              <label className="flex items-center gap-2">
                <input type="radio" checked={groupLogic==="or"} onChange={()=>setGroupLogic("or")}/>
                Ou
              </label>

            </div>

            {/* GROUP 2 */}

            <div className="grid grid-cols-5 gap-4 items-end">

              <Select value={filter2.field} onValueChange={(v) => updateFilter2({ field: v as SearchField })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {SEARCH_FIELDS.map((f)=>(
                    <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={filter2.operator} onValueChange={(v) => updateFilter2({ operator: v as Operator })}>
                <SelectTrigger><SelectValue/></SelectTrigger>
                <SelectContent>
                  {OPERATORS.map((o)=>(
                    <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Input value={filter2.search1} onChange={(e) => updateFilter2({ search1: e.target.value })} placeholder="Recherche 3"/>

              <div className="flex gap-3">
                <label className="flex items-center gap-1">
                  <input type="radio" checked={filter2.logic==="and"} onChange={()=>updateFilter2({ logic: "and" })}/>
                  Et
                </label>

                <label className="flex items-center gap-1">
                  <input type="radio" checked={filter2.logic==="or"} onChange={()=>updateFilter2({ logic: "or" })}/>
                  Ou
                </label>
              </div>

              <Input value={filter2.search2} onChange={(e) => updateFilter2({ search2: e.target.value })} placeholder="Recherche 4"/>

            </div>

          </div>

          {/* TABLE */}

          {loading ? (
            <div className="text-center py-8">Chargement...</div>
          ) : error ? (
            <div className="text-center py-8 text-red-500">{error}</div>
          ) : filteredDoctors.length === 0 ? (
            <div className="text-center py-8 text-gray-500">Aucun médecin trouvé</div>
          ) : (
            <Table>
              <TableHeader className="bg-[#001f3f]">
                <TableRow>
                  <TableHead className="text-white">Médecin</TableHead>
                  <TableHead className="text-white">Spécialité</TableHead>
                  <TableHead className="text-white">Téléphone</TableHead>
                  <TableHead className="text-white">Email</TableHead>
                  <TableHead className="text-white">Adresse</TableHead>
                  {/* <TableHead className="text-white">Patients</TableHead> */}
                  <TableHead className="text-white text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {filteredDoctors.map((doc)=>(
                  <TableRow key={doc.id}>
                    <TableCell>{doc.name}</TableCell>
                    <TableCell>{doc.specialty}</TableCell>
                    <TableCell>{doc.phone}</TableCell>
                    <TableCell>{doc.email}</TableCell>
                    <TableCell>{doc.address}</TableCell>
                    {/* <TableCell>{doc.patients?.join(", ") || ""}</TableCell> */}

                    <TableCell className="text-right space-x-2">

                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={()=>navigate(`/hr/medecins/${doc.id}`)}
                      >
                        <Eye className="w-4 h-4"/>
                      </Button>

                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={()=>navigate(`/hr/medecins/modify/${doc.id}`)}
                      >
                        <Edit3 className="w-4 h-4"/>
                      </Button>

                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          <div className="mt-4 text-sm text-gray-600">
            {filteredDoctors.length} médecin(s) trouvé(s)
          </div>

        </div>
      </div>
    </div>
  )
}
