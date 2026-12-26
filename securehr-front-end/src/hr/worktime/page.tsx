import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import axiosInstance from "@/api/axiosInstance"
import { ResourcePage, type Option, type ResourceConfig } from "@/components/resource-page"
import { allowed } from "@/lib/allowed"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { getApiErrorMessage } from "@/lib/api-error"
import { stationOptions } from "@/lib/form-options"

const config: ResourceConfig = {
  title: "Temps de travail", description: "Heures travaillées par semaine, calculées à partir des horaires", url: "/EmployeeWorktime",
  rowKey: (r) => String(r.ektCode),
  columns: [{ key: "empCode", label: "Code" }, { key: "empFullname", label: "Employé" }, { key: "empStation", label: "Poste" },
    { key: "wortimeName", label: "Semaine" }, { key: "ektWorkdays", label: "Jours" }, { key: "ektRegtime", label: "Heures normales" },
    { key: "overtimes", label: "Heures supplémentaires", render: (r) => Object.entries((r.overtimes ?? {}) as Record<string, number>)
      .map(([name, hours]) => `${name.toUpperCase()} : ${hours}`).join(", ") || "-" },
    { key: "totalHours", label: "Total" }],
  toolbar: (reload) => allowed("hrWrite") && <Generate onDone={reload} />,
}

function Generate({ onDone }: { onDone: () => void }) {
  const { t } = useTranslation(["modules", "common"])
  const [date, setDate] = useState("")
  const [station, setStation] = useState("")
  const [stations, setStations] = useState<Option[]>([])
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => { stationOptions().then(setStations).catch(() => setStations([])) }, [])

  const generate = async () => {
    setBusy(true)
    try {
      const { data } = await axiosInstance.post("/EmployeeWorktime/generate", { date, stationCode: station || null })
      setMessage(data.message)
      onDone()
    } catch (err) {
      setMessage(getApiErrorMessage(err, t("L'opération a échoué.")))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <Input type="date" className="w-40" aria-label={t("Un jour de la semaine")} value={date} onChange={(e) => setDate(e.target.value)} />
      <select className="h-9 rounded-md border bg-white px-3 text-sm" aria-label={t("Poste")} value={station} onChange={(e) => setStation(e.target.value)}>
        <option value="">{t("Tous les postes")}</option>
        {stations.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
      </select>
      <Button className="bg-[#ff6600] text-white hover:bg-[#e55a00]" disabled={!date || busy} onClick={generate}>{t("Générer la semaine")}</Button>
      {message && <p role="status" className="w-full text-sm text-gray-700">{message}</p>}
    </>
  )
}

export default function WorktimePage() {
  return <ResourcePage config={config} />
}
