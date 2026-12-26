import { useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { Download, Upload } from "lucide-react"
import axiosInstance from "@/api/axiosInstance"
import { ResourcePage, type ResourceConfig, type Row } from "@/components/resource-page"
import { allowed } from "@/lib/allowed"
import { Button } from "@/components/ui/button"
import { getApiErrorMessage } from "@/lib/api-error"
import { saveBlob } from "@/lib/csv"

function DownloadButton({ row }: { row: Row }) {
  const { t } = useTranslation(["modules", "common"])
  const download = async () => {
    try {
      const { data } = await axiosInstance.get(`/Documentation/${row.docId}/download`, { responseType: "blob" })
      saveBlob(data, `${row.docName}${row.docExtension}`)
    } catch {
      window.alert(t("Le téléchargement a échoué."))
    }
  }
  return <Button size="sm" variant="outline" onClick={download}><Download className="mr-2 h-4 w-4" />{t("Télécharger")}</Button>
}

function ImportButton({ onDone }: { onDone: () => void }) {
  const { t } = useTranslation(["modules", "common"])
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const send = async (file: File | undefined) => {
    if (!file) return
    setBusy(true)
    setError(null)
    const form = new FormData()
    form.append("file", file)
    try {
      await axiosInstance.post("/Documentation", form)
      onDone()
    } catch (err) {
      setError(getApiErrorMessage(err, t("L'importation a échoué.")))
    } finally {
      setBusy(false)
      if (input.current) input.current.value = ""
    }
  }

  return (
    <>
      <input ref={input} type="file" className="hidden" aria-label={t("Importer un document")} onChange={(e) => send(e.target.files?.[0])} />
      <Button className="bg-[#ff6600] text-white hover:bg-[#e55a00]" disabled={busy} onClick={() => input.current?.click()}>
        <Upload className="mr-2 h-4 w-4" />{busy ? t("Envoi...") : t("Importer un document")}
      </Button>
      {error && <p role="alert" className="w-full text-sm text-red-600">{error}</p>}
    </>
  )
}

function RenameButton({ row, onDone }: { row: Row; onDone: () => void }) {
  const { t } = useTranslation(["modules", "common"])
  const rename = async () => {
    const name = window.prompt(t("Nouveau nom"), String(row.docName))?.trim()
    if (!name || name === row.docName) return
    try {
      await axiosInstance.put(`/Documentation/${row.docId}`, { name })
      onDone()
    } catch (err) {
      window.alert(getApiErrorMessage(err, t("L'opération a échoué.")))
    }
  }
  return <Button size="sm" variant="ghost" onClick={rename}>{t("Renommer")}</Button>
}

export default function DocumentationPage() {
  const [version, setVersion] = useState(0)
  const refresh = () => setVersion((v) => v + 1)
  const mayImport = allowed("documentationImport")
  const config: ResourceConfig = {
    title: "Documentation", description: "Procédures, formulaires et guides de l'agence", url: "/Documentation",
    rowKey: (r) => String(r.docId),
    columns: [{ key: "docName", label: "Nom" }, { key: "docExtension", label: "Type" },
      { key: "sizeBytes", label: "Taille", render: (r) => `${Math.max(1, Math.round(Number(r.sizeBytes) / 1024)).toLocaleString("fr-FR")} Ko` },
      { key: "uploadedBy", label: "Importé par" }, { key: "createdAt", label: "Date", type: "date" },
      { key: "docId", label: "Fichier", render: (r) => (
        <span className="flex gap-1"><DownloadButton row={r} />{mayImport && <RenameButton row={r} onDone={refresh} />}</span>) }],
    toolbar: () => mayImport && <ImportButton onDone={refresh} />,
  }
  return <ResourcePage key={version} config={config} />
}
