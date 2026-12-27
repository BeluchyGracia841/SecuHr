"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Download, Plus, Eye } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { getApplicants, type Applicant } from "@/service/applicant-service"
import { IfCanOpen } from "@/lib/allowed"

const SEARCH_FIELDS = [
  { value: "name", label: "Nom des aspirants" },
  { value: "height", label: "Taille" },
  { value: "weight", label: "Poids" },
  { value: "training", label: "Formé" },
  { value: "status", label: "Statut" },
]

const OPERATORS = {
  character: ["égal à", "contient"],
  number: ["égal à", "plus grand que", "plus petit que"],
  select: ["égal à"],
}

export default function ApplicantListPage() {
  const navigate = useNavigate()
  const { t } = useTranslation(["hrPeople", "common"])

  const [applicants, setApplicants] = useState<Applicant[]>([])
  const [filteredApplicants, setFilteredApplicants] = useState<Applicant[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [searchField1, setSearchField1] = useState("name")
  const [operator1, setOperator1] = useState("égal à")
  const [searchValue1, setSearchValue1] = useState("")
  const [logic1, setLogic1] = useState<"et" | "ou">("et")
  const [searchValue2, setSearchValue2] = useState("")

  const [groupLogic, setGroupLogic] = useState<"et" | "ou">("et")

  const [searchField2, setSearchField2] = useState("height")
  const [operator2, setOperator2] = useState("égal à")
  const [searchValue3, setSearchValue3] = useState("")
  const [logic2, setLogic2] = useState<"et" | "ou">("et")
  const [searchValue4, setSearchValue4] = useState("")

  useEffect(() => {
    const load = async () => {
      setIsLoading(true)
      setLoadError(null)
      try {
        const data = await getApplicants()
        setApplicants(data)
        setFilteredApplicants(data)
      } catch (err) {
        console.error("Erreur de chargement des aspirants:", err)
        setLoadError(t("Impossible de charger les aspirants depuis le serveur."))
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [])

  const getFieldValue = (app: Applicant, field: string) => {
    if (field === "name") return `${app.firstName} ${app.lastName}`
    return (app as unknown as Record<string, unknown>)[field]
  }

  const getOperatorsForField = (field: string) => {
    if (field === "height" || field === "weight") return OPERATORS.number
    if (field === "name") return OPERATORS.character
    return OPERATORS.select
  }

  const performSearch = () => {
    let results = [...applicants]

    if (searchValue1) {
      results = results.filter((app) => {
        const fieldValue = String(getFieldValue(app, searchField1)).toLowerCase()
        const searchVal = searchValue1.toLowerCase()

        switch (operator1) {
          case "contient":
            return fieldValue.includes(searchVal)
          case "égal à":
            return fieldValue === searchVal
          case "plus grand que":
            return Number(fieldValue) > Number(searchVal)
          case "plus petit que":
            return Number(fieldValue) < Number(searchVal)
          default:
            return true
        }
      })
    }

    if (searchValue2) {
      const secondResults = applicants.filter((app) => {
        const fieldValue = String(getFieldValue(app, searchField1)).toLowerCase()
        const searchVal = searchValue2.toLowerCase()

        switch (operator1) {
          case "contient":
            return fieldValue.includes(searchVal)
          case "égal à":
            return fieldValue === searchVal
          case "plus grand que":
            return Number(fieldValue) > Number(searchVal)
          case "plus petit que":
            return Number(fieldValue) < Number(searchVal)
          default:
            return true
        }
      })

      if (logic1 === "et") {
        results = results.filter((app) => secondResults.includes(app))
      } else {
        results = [...new Set([...results, ...secondResults])]
      }
    }

    if (searchValue3) {
      const group2Results = applicants.filter((app) => {
        const fieldValue = String(getFieldValue(app, searchField2)).toLowerCase()
        const searchVal = searchValue3.toLowerCase()

        switch (operator2) {
          case "contient":
            return fieldValue.includes(searchVal)
          case "égal à":
            return fieldValue === searchVal
          case "plus grand que":
            return Number(fieldValue) > Number(searchVal)
          case "plus petit que":
            return Number(fieldValue) < Number(searchVal)
          default:
            return true
        }
      })

      if (groupLogic === "et") {
        results = results.filter((app) => group2Results.includes(app))
      } else {
        results = [...new Set([...results, ...group2Results])]
      }
    }

    setFilteredApplicants(results)
  }

  const downloadCSV = () => {
    const headers = [t("Code"), t("Nom"), t("Prénom"), t("Taille"), t("Poids"), t("Formation"), t("Statut")]
    const rows = filteredApplicants.map((a) => [
      a.code,
      a.lastName,
      a.firstName,
      a.height,
      a.weight,
      a.training,
      a.status,
    ])

    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n")
    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)

    const a = document.createElement("a")
    a.href = url
    a.download = "aspirants.csv"
    a.click()
  }

  return (
    <div className="min-h-screen bg-[#f5f5f5] p-8">
      <div className="max-w-full">

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#111827]">{t("Liste des Aspirants")}</h1>
          <p className="text-gray-600">{t("Gestion des aspirants")}</p>
          {loadError && <p className="text-red-600 mt-2">{loadError}</p>}
          {isLoading && <p className="text-gray-500 mt-2">{t("Chargement...")}</p>}
        </div>

        {/* FILTER CARD */}
        <Card className="p-6 mb-6">

          <div className="space-y-4">

            {/* GROUP 1 */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">

              <Select value={searchField1} onValueChange={setSearchField1}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {SEARCH_FIELDS.map((f) => (
                    <SelectItem key={f.value} value={f.value}>
                      {t(f.label)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={operator1} onValueChange={setOperator1}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {getOperatorsForField(searchField1).map((op) => (
                    <SelectItem key={op} value={op}>{t(op)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Input
                placeholder={t("Recherche 1")}
                value={searchValue1}
                onChange={(e) => setSearchValue1(e.target.value)}
              />

              <div className="flex gap-3">
                <label>
                  <input type="radio" checked={logic1 === "et"} onChange={() => setLogic1("et")} /> {t("Et")}
                </label>
                <label>
                  <input type="radio" checked={logic1 === "ou"} onChange={() => setLogic1("ou")} /> {t("Ou")}
                </label>
              </div>

              <Input
                placeholder={t("Recherche 2")}
                value={searchValue2}
                onChange={(e) => setSearchValue2(e.target.value)}
              />

            </div>

            {/* GROUP LOGIC */}
            <div className="flex justify-center">
              <label className="mr-6">
                <input type="radio" checked={groupLogic === "et"} onChange={() => setGroupLogic("et")} /> {t("Et")}
              </label>
              <label>
                <input type="radio" checked={groupLogic === "ou"} onChange={() => setGroupLogic("ou")} /> {t("Ou")}
              </label>
            </div>

            {/* GROUP 2 */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">

              <Select value={searchField2} onValueChange={setSearchField2}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {SEARCH_FIELDS.map((f) => (
                    <SelectItem key={f.value} value={f.value}>
                      {t(f.label)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={operator2} onValueChange={setOperator2}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {getOperatorsForField(searchField2).map((op) => (
                    <SelectItem key={op} value={op}>{t(op)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Input
                placeholder={t("Recherche 3")}
                value={searchValue3}
                onChange={(e) => setSearchValue3(e.target.value)}
              />

              <div className="flex gap-3">
                <label>
                  <input type="radio" checked={logic2 === "et"} onChange={() => setLogic2("et")} /> {t("Et")}
                </label>
                <label>
                  <input type="radio" checked={logic2 === "ou"} onChange={() => setLogic2("ou")} /> {t("Ou")}
                </label>
              </div>

              <Input
                placeholder={t("Recherche 4")}
                value={searchValue4}
                onChange={(e) => setSearchValue4(e.target.value)}
              />

            </div>

            <div className="flex justify-end">
              <Button onClick={performSearch} className="bg-[#ff6600] text-white">
                {t("Recherche")}
              </Button>
            </div>

          </div>
        </Card>

        {/* TABLE */}
        <Card>

          <div className="p-6">

            <div className="flex justify-between mb-4">

              <h2 className="font-semibold">
                {t("Aspirants trouvés")}: {filteredApplicants.length}
              </h2>

              <div className="flex gap-2">

                <Button onClick={downloadCSV} className="bg-green-600 text-white">
                  <Download className="w-4 h-4 mr-2" />
                  {t("Téléchargement")}
                </Button>

                <IfCanOpen path="/hr/applicants/new">
                  <Button
                    onClick={() => navigate("/hr/applicants/new")}
                    className="bg-[#ff6600] text-white"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    {t("Nouveau")}
                  </Button>
                </IfCanOpen>

              </div>
            </div>

            <Table>
              <TableHeader>
                <TableRow className="bg-[#f0f0f0]">
                  <TableHead>{t("Code")}</TableHead>
                  <TableHead>{t("Nom")}</TableHead>
                  <TableHead>{t("Prénom")}</TableHead>
                  <TableHead>{t("Taille")}</TableHead>
                  <TableHead>{t("Poids")}</TableHead>
                  <TableHead>{t("Formation")}</TableHead>
                  <TableHead>{t("Statut")}</TableHead>
                  <TableHead>{t("Action")}</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {filteredApplicants.map((a) => (
                  <TableRow key={a.code}>
                    <TableCell>{a.code}</TableCell>
                    <TableCell>{a.lastName}</TableCell>
                    <TableCell>{a.firstName}</TableCell>
                    <TableCell>{a.height}</TableCell>
                    <TableCell>{a.weight}</TableCell>
                    <TableCell>{a.training}</TableCell>
                    <TableCell>{a.status}</TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate(`/hr/applicants/${a.code}`)}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>

            </Table>

          </div>

        </Card>

      </div>
    </div>
  )
}
