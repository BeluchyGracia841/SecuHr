"use client"
import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Search, MoreVertical, Plus, X } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { getScheduleTypes, toInputTime, type ScheduleType } from "@/service/schedule-service"
import { IfCanOpen } from "@/lib/allowed"

export default function ScheduleListPage() {
   const navigate = useNavigate()
  const { t } = useTranslation(["settings", "common"])
  const [searchTerm, setSearchTerm] = useState("")
  const [schedules, setSchedules] = useState<ScheduleType[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getScheduleTypes()
      .then(setSchedules)
      .catch((err) =>
        setError(
          err?.response?.data?.message ?? "Erreur lors du chargement des horaires",
        ),
      )
      .finally(() => setLoading(false))
  }, [])

  const filteredSchedules = schedules.filter((schedule) => {
    const term = searchTerm.toLowerCase()
    return (
      schedule.schedName.toLowerCase().includes(term) ||
      schedule.schedAbrev.toLowerCase().includes(term) ||
      (schedule.schedDescrip ?? "").toLowerCase().includes(term)
    )
  })

  const handleEdit = (schedName: string) => {
    navigate(`/settings/schedules/modify/${encodeURIComponent(schedName)}`)
  }

  const handleClose = () => {
    navigate("/")
  }

  return (
    <div className="min-h-screen bg-gray-50">

      <main className="container mx-auto px-6 py-8">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap gap-3 items-center justify-between">
              <CardTitle className="text-2xl font-bold text-[#111827]">{t("Horaires ({{count}})", { count: filteredSchedules.length })}</CardTitle>
              <div className="flex items-center gap-4">
                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    type="text"
                    placeholder={t("Rechercher...")}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <IfCanOpen path="/settings/schedules/new">
                  <Button
                    onClick={() => navigate("/settings/schedules/new")}
                    className="bg-[#ff6600] hover:bg-[#ff6600]/90 text-white"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    {t("Nouveau")}
                  </Button>
                </IfCanOpen>
                <Button onClick={handleClose} variant="outline" className="text-[#111827] bg-transparent">
                  <X className="w-4 h-4 mr-2" />
                  {t("Sortie")}
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {error && (
              <p className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}
            {loading ? (
              <p className="text-sm text-muted-foreground">{t("Chargement...")}</p>
            ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-[#111827] font-semibold">{t("Nom")}</TableHead>
                  <TableHead className="text-[#111827] font-semibold">{t("Abréviation")}</TableHead>
                  <TableHead className="text-[#111827] font-semibold">{t("Horaire")}</TableHead>
                  <TableHead className="text-[#111827] font-semibold">{t("Heures Supp.")}</TableHead>
                  <TableHead className="text-[#111827] font-semibold">{t("Statut")}</TableHead>
                  <TableHead className="text-[#111827] font-semibold text-right">{t("Action")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSchedules.map((schedule) => (
                  <TableRow key={schedule.schedName}>
                    <TableCell className="font-medium">{schedule.schedName}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-mono">
                        {schedule.schedAbrev}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div>
                          {t("Jour {{startDay}}: {{startTime}} - Jour {{endDay}}: {{endTime}}", {
                            startDay: schedule.startDayInitial,
                            startTime: toInputTime(schedule.schedStartTime),
                            endDay: schedule.endDayInitial,
                            endTime: toInputTime(schedule.schedEndTime),
                          })}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div>{t(schedule.overtimeMethod)}</div>
                        <div className="text-muted-foreground">{t("Après {{hours}}h", { hours: schedule.overtimeStartHour })}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={schedule.overtimeStatus === "Applicable" ? "default" : "secondary"}
                        className={
                          schedule.overtimeStatus === "Applicable"
                            ? "bg-green-100 text-green-800"
                            : "bg-gray-100 text-gray-800"
                        }
                      >
                        {t(schedule.overtimeStatus)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <IfCanOpen path="/settings/schedules/new">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEdit(schedule.schedName)}>{t("Edit")}</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </IfCanOpen>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
