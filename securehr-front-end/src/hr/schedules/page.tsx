import { useCallback, useEffect, useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import { ChevronLeft, ChevronRight, Loader2, Lock } from "lucide-react"
import axiosInstance from "@/api/axiosInstance"
import { type Option } from "@/components/resource-page"
import { allowed } from "@/lib/allowed"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { getApiErrorMessage } from "@/lib/api-error"
import { stationOptions } from "@/lib/form-options"
import { getScheduleTypes, type ScheduleType } from "@/service/schedule-service"

interface Day { schedDate: string; schedName: string; startTime: string; endTime: string; schedRemark: string | null }
interface Week { empCode: string; employeeName: string; station: string | null; locked: boolean; days: Day[] }

const REMARKS = [
  { value: "AMO", label: "Absence motivée" }, { value: "DSO", label: "Double service d'office" },
  { value: "OFO", label: "Off d'office" }, { value: "TJO", label: "Travail jour off" },
]

// Local dates throughout: toISOString() would shift the day west of Greenwich.
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)

/** Everyone's week on one grid: a schedule and a remark per day, Sunday first. */
export default function WeekSchedulePage() {
  const { t, i18n } = useTranslation(["modules", "common"])
  const [date, setDate] = useState(() => new Date())
  const [station, setStation] = useState("")
  const [search, setSearch] = useState("")
  const [query, setQuery] = useState("")
  const [stations, setStations] = useState<Option[]>([])
  const [types, setTypes] = useState<ScheduleType[]>([])
  const [weeks, setWeeks] = useState<Week[]>([])
  const [changed, setChanged] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null)
  const mayWrite = allowed("hrWrite")

  const days = useMemo(() => {
    const sunday = addDays(date, -date.getDay())
    return Array.from({ length: 7 }, (_, i) => addDays(sunday, i))
  }, [date])
  const weekDate = iso(days[0])

  useEffect(() => {
    Promise.all([stationOptions().then(setStations), getScheduleTypes({ pageSize: 100 }).then(setTypes)])
      .catch((err) => setMessage({ text: getApiErrorMessage(err, t("Impossible de charger les choix.")), ok: false }))
  }, [t])

  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), 350)
    return () => clearTimeout(timer)
  }, [search])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await axiosInstance.get("/EmployeeSchedule/week", { params: { date: weekDate, station, search: query } })
      setWeeks(data.data)
      setChanged(new Set())
    } catch (err) {
      setMessage({ text: getApiErrorMessage(err, t("Impossible de charger les données.")), ok: false })
    } finally {
      setLoading(false)
    }
  }, [weekDate, station, query, t])

  useEffect(() => { void load() }, [load])

  /** Unsaved cells would be lost by a reload, so say so first. */
  const leave = (move: () => void) => {
    if (changed.size === 0 || window.confirm(t("Les modifications non enregistrées seront perdues. Continuer ?"))) {
      setMessage(null)
      move()
    }
  }

  const edit = (empCode: string, day: string, patch: Partial<Day> | null) => {
    setWeeks((prev) => prev.map((week) => {
      if (week.empCode !== empCode) return week
      const rest = week.days.filter((d) => d.schedDate.slice(0, 10) !== day)
      if (patch === null) return { ...week, days: rest }
      const current = week.days.find((d) => d.schedDate.slice(0, 10) === day)
      return { ...week, days: [...rest, { schedRemark: null, ...current, ...patch, schedDate: day } as Day] }
    }))
    setChanged((prev) => new Set(prev).add(empCode))
  }

  const pick = (empCode: string, day: string, name: string) => {
    const type = types.find((s) => s.schedName === name)
    edit(empCode, day, type ? { schedName: name, startTime: type.schedStartTime, endTime: type.schedEndTime } : null)
  }

  const save = async () => {
    setSaving(true)
    const failed: string[] = []
    const kept = new Set<string>()
    for (const week of weeks.filter((w) => changed.has(w.empCode))) {
      try {
        await axiosInstance.put(`/EmployeeSchedule/week/${encodeURIComponent(week.empCode)}`, week.days, { params: { date: weekDate } })
      } catch (err) {
        kept.add(week.empCode)
        failed.push(`${week.employeeName} : ${getApiErrorMessage(err, t("L'opération a échoué."))}`)
      }
    }
    setChanged(kept)
    setMessage(failed.length ? { text: failed.join("\n"), ok: false } : { text: t("Horaires enregistrés."), ok: true })
    setSaving(false)
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{t("Horaires de la semaine")}</h1>
        <p className="text-gray-600">{t("Une semaine va du dimanche au samedi. Une semaine déjà calculée dans le temps de travail est verrouillée.")}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" size="sm" aria-label={t("Semaine précédente")} onClick={() => leave(() => setDate(addDays(date, -7)))}><ChevronLeft className="h-4 w-4" /></Button>
        <Input type="date" className="w-40" aria-label={t("Un jour de la semaine")} value={iso(date)}
          onChange={(e) => { const [y, m, d] = e.target.value.split("-").map(Number); if (y > 1999) leave(() => setDate(new Date(y, m - 1, d))) }} />
        <Button variant="outline" size="sm" aria-label={t("Semaine suivante")} onClick={() => leave(() => setDate(addDays(date, 7)))}><ChevronRight className="h-4 w-4" /></Button>
        <select className="h-9 rounded-md border bg-white px-3 text-sm" aria-label={t("Poste")} value={station} onChange={(e) => { const v = e.target.value; leave(() => setStation(v)) }}>
          <option value="">{t("Tous les postes")}</option>
          {stations.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
        <Input className="min-w-48 flex-1" placeholder={t("Rechercher...")} aria-label={t("Rechercher...")} value={search}
          disabled={changed.size > 0} onChange={(e) => setSearch(e.target.value)} />
        {mayWrite && (
          <Button className="bg-[#ff6600] text-white hover:bg-[#e55a00]" disabled={changed.size === 0 || saving} onClick={save}>
            {saving ? t("Enregistrement...") : t("Enregistrer")}
          </Button>
        )}
      </div>
      {message && <p role="status" className={`whitespace-pre-line rounded-md border p-3 text-sm ${message.ok ? "border-green-200 bg-green-50 text-green-700" : "border-red-200 bg-red-50 text-red-700"}`}>{message.text}</p>}
      <Card>
        <CardContent className="overflow-x-auto p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("Employé")}</TableHead>
                {days.map((d) => <TableHead key={iso(d)}>{d.toLocaleDateString(i18n.language, { weekday: "short", day: "2-digit", month: "2-digit" })}</TableHead>)}
              </TableRow>
            </TableHeader>
            <TableBody>
              {weeks.map((week) => (
                <TableRow key={week.empCode} className={changed.has(week.empCode) ? "bg-amber-50" : ""}>
                  <TableCell className="whitespace-nowrap">
                    <span className="flex items-center gap-1 font-medium">{week.employeeName}{week.locked && <Lock className="h-3.5 w-3.5 text-gray-400" aria-label={t("Semaine verrouillée")} />}</span>
                    <span className="text-xs text-gray-500">{week.empCode}{week.station && ` · ${week.station}`}</span>
                  </TableCell>
                  {days.map((d) => {
                    const key = iso(d)
                    const day = week.days.find((x) => x.schedDate.slice(0, 10) === key)
                    const disabled = !mayWrite || week.locked
                    return (
                      <TableCell key={key} className="space-y-1 align-top">
                        <select className="w-24 rounded border bg-white px-1 py-1 text-xs disabled:opacity-60" disabled={disabled}
                          aria-label={`${week.employeeName} ${key}`} value={day?.schedName ?? ""} onChange={(e) => pick(week.empCode, key, e.target.value)}>
                          <option value="">-</option>
                          {types.map((s) => <option key={s.schedName} value={s.schedName}>{s.schedName}</option>)}
                        </select>
                        {day && (
                          <select className="block w-24 rounded border bg-white px-1 py-1 text-xs disabled:opacity-60" disabled={disabled}
                            aria-label={`${t("Remarque")} ${week.employeeName} ${key}`} value={day.schedRemark ?? ""}
                            onChange={(e) => edit(week.empCode, key, { schedRemark: e.target.value || null })}>
                            <option value="">{t("Présent")}</option>
                            {REMARKS.map((r) => <option key={r.value} value={r.value}>{t(r.label)}</option>)}
                          </select>
                        )}
                      </TableCell>
                    )
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {loading && <p className="flex justify-center p-6"><Loader2 className="h-5 w-5 animate-spin" /></p>}
          {!loading && weeks.length === 0 && <p className="p-6 text-center text-gray-500">{t("Aucun élément à afficher.")}</p>}
        </CardContent>
      </Card>
    </div>
  )
}
