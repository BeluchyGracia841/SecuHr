import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import axiosInstance from "@/api/axiosInstance"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { getApiErrorMessage } from "@/lib/api-error"

interface Target { key: string; label: string; fields: { name: string; required: boolean }[] }

const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "")

/** Column titles: the first line, split the way the server will split it. */
const readHeaders = async (file: File): Promise<string[]> => {
  const line = (await file.text()).replace(/^\ufeff/, "").split(/\r?\n/, 1)[0]
  const separator = line.split(";").length > line.split(",").length ? ";" : ","
  return line.split(separator).map((h) => h.trim().replace(/^"|"$/g, "")).filter(Boolean)
}

/** Loads a CSV into one of the tables: file, table, then which column is which. */
export default function ImportPage() {
  const { t } = useTranslation(["modules", "common"])
  const [targets, setTargets] = useState<Target[]>([])
  const [target, setTarget] = useState("")
  const [file, setFile] = useState<File | null>(null)
  const [headers, setHeaders] = useState<string[]>([])
  const [mapping, setMapping] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null)

  useEffect(() => {
    axiosInstance.get("/admin/system-settings/import/targets").then(({ data }) => setTargets(data.data))
      .catch((err) => setMessage({ text: getApiErrorMessage(err, t("Impossible de charger les données.")), ok: false }))
  }, [t])

  const fields = targets.find((x) => x.key === target)?.fields ?? []

  // Columns named like a field are matched at once; the rest is left to choose.
  useEffect(() => {
    const wanted = targets.find((x) => x.key === target)?.fields ?? []
    setMapping(Object.fromEntries(wanted.flatMap((f) => {
      const match = headers.find((h) => plain(h) === plain(f.name))
      return match ? [[f.name, match]] : []
    })))
  }, [target, headers, targets])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) return
    setBusy(true)
    setMessage(null)
    const form = new FormData()
    form.append("file", file)
    form.append("mapping", JSON.stringify(mapping))
    try {
      const { data } = await axiosInstance.post(`/admin/system-settings/import/${target}`, form)
      setMessage({ text: data.message, ok: true })
    } catch (err) {
      setMessage({ text: getApiErrorMessage(err, t("L'importation a échoué.")), ok: false })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{t("Importer un fichier CSV")}</h1>
        <p className="text-gray-600">{t("Tout est importé, ou rien : une erreur indique la ligne à corriger.")}</p>
      </div>
      <Card>
        <CardContent className="pt-6">
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="file">{t("Fichier CSV")}</Label>
              <Input id="file" type="file" accept=".csv,text/csv" required onChange={async (e) => {
                const chosen = e.target.files?.[0] ?? null
                setFile(chosen)
                setMessage(null)
                setHeaders(chosen ? await readHeaders(chosen) : [])
              }} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="target">{t("Données à importer")}</Label>
              <select id="target" required className="h-9 w-full rounded-md border bg-white px-3 text-sm" value={target} onChange={(e) => setTarget(e.target.value)}>
                <option value="">{t("Spécifier")}</option>
                {targets.map((x) => <option key={x.key} value={x.key}>{x.label}</option>)}
              </select>
            </div>
            {headers.length > 0 && fields.map((f) => (
              <div key={f.name} className="grid grid-cols-2 items-center gap-4">
                <Label htmlFor={`map-${f.name}`}>{f.name}{f.required && " *"}</Label>
                <select id={`map-${f.name}`} required={f.required} className="h-9 rounded-md border bg-white px-3 text-sm" value={mapping[f.name] ?? ""}
                  onChange={(e) => setMapping((prev) => {
                    const next = { ...prev }
                    if (e.target.value) next[f.name] = e.target.value
                    else delete next[f.name]
                    return next
                  })}>
                  <option value="">{t("Aucune colonne")}</option>
                  {headers.map((h) => <option key={h} value={h}>{h}</option>)}
                </select>
              </div>
            ))}
            {message && <p role="status" className={message.ok ? "text-green-700" : "text-red-600"}>{message.text}</p>}
            <Button type="submit" disabled={busy || !file || !target}>{busy ? t("Envoi...") : t("Importer")}</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
