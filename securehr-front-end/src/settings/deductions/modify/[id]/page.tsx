"use client"

import { useCallback, useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { AlertCircle, ArrowLeft, Calculator, Loader2, Plus, Save, Trash2 } from "lucide-react"
import {
  APP_PARAMETERS,
  DEDUCT_BEARERS,
  DEDUCT_TYPES,
  FORMULA_PARAMETERS,
  addFormula,
  getDeductibleById,
  removeFormula,
  simulateDeductible,
  updateDeductible,
  type Deductible,
} from "@/service/deductible-service"
import { getApiErrorMessage } from "@/lib/api-error"

/** Reads a bracket back in words, so a wrong one is visible at a glance. */
function describeFormula(
  parameter: string,
  v1: number,
  v2: number | null | undefined,
  percent: number | null | undefined,
  value: number | null | undefined,
  t: (key: string, options?: Record<string, unknown>) => string,
): string {
  const parts: string[] = []
  if (percent) parts.push(`${percent} %`)
  if (value) parts.push(`${value.toLocaleString()} HTG`)
  const takes = parts.length > 0 ? parts.join(" + ") : t("rien")

  switch (parameter) {
    case "tout":
      return t("{{takes}} sur tout le salaire", { takes })
    case "inférieur ou égal à":
      return t("{{takes}} si le salaire ≤ {{v1}}", { takes, v1: v1.toLocaleString() })
    case "supérieur ou égal à":
      return t("{{takes}} si le salaire ≥ {{v1}}", { takes, v1: v1.toLocaleString() })
    case "compris entre":
      return t("{{takes}} si le salaire est entre {{v1}} et {{v2}}", {
        takes,
        v1: v1.toLocaleString(),
        v2: (v2 ?? 0).toLocaleString(),
      })
    default:
      return takes
  }
}

export default function ModifyDeductionPage() {
  const { t } = useTranslation(["settings", "common"])
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const deductCode = Number(id)

  const [deductible, setDeductible] = useState<Deductible | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [saved, setSaved] = useState(false)

  const [form, setForm] = useState({
    deductName: "",
    deductAbrev: "",
    deductType: "Légale",
    deductBearer: "Employé",
    appParameter: "Un seul à la fois",
    deductComment: "",
  })

  const [formula, setFormula] = useState({
    parameter: "tout",
    paramValue1: "",
    paramValue2: "",
    appPercent: "",
    appValue: "",
  })
  const [addingFormula, setAddingFormula] = useState(false)

  const [testSalary, setTestSalary] = useState("30000")
  const [testResult, setTestResult] = useState<number | null>(null)
  const [testing, setTesting] = useState(false)

  const load = useCallback(async () => {
    if (!Number.isFinite(deductCode)) return
    try {
      const data = await getDeductibleById(deductCode)
      setDeductible(data)
      setForm({
        deductName: data.deductName ?? "",
        deductAbrev: data.deductAbrev ?? "",
        deductType: data.deductType ?? "Légale",
        deductBearer: data.deductBearer ?? "Employé",
        appParameter: data.appParameter ?? "Un seul à la fois",
        deductComment: data.deductComment ?? "",
      })
    } catch (err) {
      setError(getApiErrorMessage(err, t("Erreur lors du chargement de la déduction")))
    } finally {
      setLoading(false)
    }
  }, [deductCode, t])

  useEffect(() => {
    load()
  }, [load])

  const handleSave = async () => {
    setError("")
    setSaving(true)
    try {
      await updateDeductible(deductCode, {
        deductName: form.deductName.trim(),
        deductAbrev: form.deductAbrev.trim(),
        deductType: form.deductType,
        deductBearer: form.deductBearer,
        appParameter: form.appParameter,
        deductComment: form.deductComment.trim() || undefined,
      })
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
      await load()
    } catch (err) {
      setError(getApiErrorMessage(err, t("Erreur lors de l'enregistrement")))
    } finally {
      setSaving(false)
    }
  }

  const handleAddFormula = async () => {
    const percent = formula.appPercent === "" ? null : Number(formula.appPercent)
    const value = formula.appValue === "" ? null : Number(formula.appValue)

    if (percent === null && value === null) {
      setError(t("Une formule doit retenir un pourcentage, un montant, ou les deux."))
      return
    }
    if (formula.parameter === "compris entre" && formula.paramValue2 === "") {
      setError(t("La borne haute est requise pour « compris entre »."))
      return
    }

    setError("")
    setAddingFormula(true)
    try {
      await addFormula(deductCode, {
        parameter: formula.parameter,
        paramValue1: Number(formula.paramValue1 || 0),
        paramValue2: formula.paramValue2 === "" ? null : Number(formula.paramValue2),
        appPercent: percent,
        appValue: value,
      })
      setFormula({ parameter: "tout", paramValue1: "", paramValue2: "", appPercent: "", appValue: "" })
      setTestResult(null)
      await load()
    } catch (err) {
      setError(getApiErrorMessage(err, t("Erreur lors de l'ajout de la formule")))
    } finally {
      setAddingFormula(false)
    }
  }

  const handleRemoveFormula = async (formCode: number) => {
    setError("")
    try {
      await removeFormula(formCode)
      setTestResult(null)
      await load()
    } catch (err) {
      setError(getApiErrorMessage(err, t("Erreur lors de la suppression de la formule")))
    }
  }

  const handleTest = async () => {
    setTesting(true)
    setError("")
    try {
      setTestResult(await simulateDeductible(deductCode, Number(testSalary || 0)))
    } catch (err) {
      setError(getApiErrorMessage(err, t("Erreur lors du calcul")))
    } finally {
      setTesting(false)
    }
  }

  // Une valeur déjà enregistrée qui ne figure pas dans la liste (orthographe
  // d'un ancien import, par exemple "Legale" sans accent) doit rester visible :
  // sans ça, le champ paraît vide et on croit l'information perdue.
  const withCurrent = (options: readonly string[], current: string) =>
    options.includes(current) ? [...options] : [...options, current].filter(Boolean)

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[#ff6600]" />
      </div>
    )
  }

  const formulas = deductible?.formulas ?? []

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="container mx-auto px-6 py-8 max-w-4xl space-y-6">
        <Button variant="ghost" onClick={() => navigate("/settings/deductions/list")}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          {t("Retour", { ns: "common" })}
        </Button>

        {error && (
          <Alert className="bg-red-50 border-red-200">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-700">{error}</AlertDescription>
          </Alert>
        )}
        {saved && (
          <Alert className="bg-green-50 border-green-200">
            <AlertDescription className="text-green-700">
              {t("Déduction enregistrée.")}
            </AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-[#111827]">
              {t("Modifier la Déduction")} — {deductible?.deductName}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">{t("Nom *")}</Label>
                <Input
                  id="name"
                  value={form.deductName}
                  maxLength={20}
                  onChange={(e) => setForm({ ...form, deductName: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="abrev">{t("Abréviation *")}</Label>
                <Input
                  id="abrev"
                  value={form.deductAbrev}
                  maxLength={8}
                  onChange={(e) => setForm({ ...form, deductAbrev: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>{t("Type *")}</Label>
                <Select value={form.deductType} onValueChange={(v) => setForm({ ...form, deductType: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {withCurrent(DEDUCT_TYPES, form.deductType).map((type) => (
                      <SelectItem key={type} value={type}>{t(type)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>{t("À la charge de *")}</Label>
                <Select value={form.deductBearer} onValueChange={(v) => setForm({ ...form, deductBearer: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {withCurrent(DEDUCT_BEARERS, form.deductBearer).map((bearer) => (
                      <SelectItem key={bearer} value={bearer}>{t(bearer)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>{t("Application des formules *")}</Label>
                <Select value={form.appParameter} onValueChange={(v) => setForm({ ...form, appParameter: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {withCurrent(APP_PARAMETERS, form.appParameter).map((param) => (
                      <SelectItem key={param} value={param}>{t(param)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="comment">{t("Commentaire")}</Label>
              <Textarea
                id="comment"
                value={form.deductComment}
                maxLength={80}
                onChange={(e) => setForm({ ...form, deductComment: e.target.value })}
              />
            </div>

            <div className="flex justify-end">
              <Button
                onClick={handleSave}
                disabled={saving}
                className="bg-[#ff6600] hover:bg-[#ff6600]/90 text-white"
              >
                {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                {t("Sauvegarder", { ns: "common" })}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl font-bold text-[#111827]">
              {t("Formules")} ({formulas.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {formulas.length === 0 && (
              <Alert className="bg-red-50 border-red-200">
                <AlertCircle className="h-4 w-4 text-red-600" />
                <AlertDescription className="text-red-700">
                  {t("Sans formule, cette déduction ne retient rien sur la paie.")}
                </AlertDescription>
              </Alert>
            )}

            {formulas.length > 0 && (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-[#111827] hover:bg-[#111827]">
                      <TableHead className="text-white">{t("Règle")}</TableHead>
                      <TableHead className="text-white text-right">{t("Action")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {formulas.map((f) => (
                      <TableRow key={f.formCode}>
                        <TableCell>
                          {describeFormula(f.parameter, f.paramValue1, f.paramValue2, f.appPercent, f.appValue, t)}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-600"
                            onClick={() => handleRemoveFormula(f.formCode)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}

            <Card className="p-4 bg-amber-50 border-amber-200">
              <h4 className="font-semibold text-[#111827] mb-4">{t("Ajouter une formule")}</h4>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>{t("S'applique quand le salaire est")}</Label>
                    <Select
                      value={formula.parameter}
                      onValueChange={(v) => setFormula({ ...formula, parameter: v })}
                    >
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {FORMULA_PARAMETERS.map((param) => (
                          <SelectItem key={param} value={param}>{t(param)}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>{formula.parameter === "compris entre" ? t("De") : t("Valeur")}</Label>
                    <Input
                      type="number"
                      disabled={formula.parameter === "tout"}
                      value={formula.paramValue1}
                      onChange={(e) => setFormula({ ...formula, paramValue1: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>{t("À")}</Label>
                    <Input
                      type="number"
                      disabled={formula.parameter !== "compris entre"}
                      value={formula.paramValue2}
                      onChange={(e) => setFormula({ ...formula, paramValue2: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>{t("Pourcentage (%)")}</Label>
                    <Input
                      type="number"
                      step="any"
                      value={formula.appPercent}
                      onChange={(e) => setFormula({ ...formula, appPercent: e.target.value })}
                      placeholder={t("Ex: 6")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>{t("Montant fixe (HTG)")}</Label>
                    <Input
                      type="number"
                      step="any"
                      value={formula.appValue}
                      onChange={(e) => setFormula({ ...formula, appValue: e.target.value })}
                      placeholder={t("Ex: 500")}
                    />
                  </div>
                </div>

                <p className="text-xs text-gray-600">
                  {t("Les deux peuvent être remplis : la retenue est alors le pourcentage plus le montant.")}
                </p>

                <div className="flex justify-end">
                  <Button onClick={handleAddFormula} disabled={addingFormula} variant="outline">
                    {addingFormula ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Plus className="w-4 h-4 mr-2" />
                    )}
                    {t("Ajouter", { ns: "common" })}
                  </Button>
                </div>
              </div>
            </Card>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl font-bold text-[#111827]">
              {t("Vérifier le barème")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-gray-600">
              {t("Le montant affiché est exactement celui que la paie retiendra.")}
            </p>
            <div className="flex items-end gap-3">
              <div className="space-y-2 flex-1 max-w-xs">
                <Label htmlFor="test-salary">{t("Salaire brut (HTG)")}</Label>
                <Input
                  id="test-salary"
                  type="number"
                  value={testSalary}
                  onChange={(e) => setTestSalary(e.target.value)}
                />
              </div>
              <Button onClick={handleTest} disabled={testing} variant="outline">
                {testing ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Calculator className="w-4 h-4 mr-2" />
                )}
                {t("Calculer")}
              </Button>
            </div>
            {testResult !== null && (
              <p className="text-lg font-semibold text-[#111827]">
                {t("Retenue")} : {testResult.toLocaleString()} HTG
              </p>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
