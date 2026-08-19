"use client"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Search, MoreVertical, Plus, X } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

interface Schedule {
  id: number
  code: string
  name: string
  abbreviation: string
  description: string
  startDay: number
  startTime: string
  endDay: number
  endTime: string
  overtimeStatus: "Applicable" | "Non-applicable"
  overtimeMethod: "Journalier" | "Hebdomadaire"
  overtimeStartHour: number
}

export default function ScheduleListPage() {
   const navigate = useNavigate()
  const { t } = useTranslation(["settings", "common"])
  const [searchTerm, setSearchTerm] = useState("")

  const [schedules] = useState<Schedule[]>([
    {
      id: 1,
      code: "JR01",
      name: "Horaire de Jour Standard",
      abbreviation: "JR01",
      description: "Horaire de jour pour agents de sécurité réguliers",
      startDay: 0,
      startTime: "08:00",
      endDay: 0,
      endTime: "16:00",
      overtimeStatus: "Applicable",
      overtimeMethod: "Journalier",
      overtimeStartHour: 8,
    },
    {
      id: 2,
      code: "NT01",
      name: "Horaire de Nuit",
      abbreviation: "NT01",
      description: "Horaire de nuit pour surveillance nocturne",
      startDay: 0,
      startTime: "22:00",
      endDay: 1,
      endTime: "06:00",
      overtimeStatus: "Applicable",
      overtimeMethod: "Hebdomadaire",
      overtimeStartHour: 40,
    },
    {
      id: 3,
      code: "WE01",
      name: "Horaire de Fin de Semaine",
      abbreviation: "WE01",
      description: "Horaire spécial pour les weekends",
      startDay: 0,
      startTime: "09:00",
      endDay: 0,
      endTime: "17:00",
      overtimeStatus: "Non-applicable",
      overtimeMethod: "Journalier",
      overtimeStartHour: 8,
    },
  ])

  const filteredSchedules = schedules.filter(
    (schedule) =>
      schedule.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      schedule.abbreviation.toLowerCase().includes(searchTerm.toLowerCase()) ||
      schedule.description.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleEdit = (id: number) => {
   navigate(`/settings/schedules/modify/${id}`)
  }

  const handleClose = () => {
    navigate("/")
  }

  return (
    <div className="min-h-screen bg-gray-50">

      <main className="container mx-auto px-6 py-8">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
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
                <Button
                  onClick={() => navigate("/settings/schedules/new")}
                  className="bg-[#ff6600] hover:bg-[#ff6600]/90 text-white"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  {t("Nouveau")}
                </Button>
                <Button onClick={handleClose} variant="outline" className="text-[#111827] bg-transparent">
                  <X className="w-4 h-4 mr-2" />
                  {t("Sortie")}
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-[#111827] font-semibold">{t("Code")}</TableHead>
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
                  <TableRow key={schedule.id}>
                    <TableCell className="font-medium">{schedule.code}</TableCell>
                    <TableCell>{schedule.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-mono">
                        {schedule.abbreviation}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div>
                          {t("Jour {{startDay}}: {{startTime}} - Jour {{endDay}}: {{endTime}}", {
                            startDay: schedule.startDay,
                            startTime: schedule.startTime,
                            endDay: schedule.endDay,
                            endTime: schedule.endTime,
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
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEdit(schedule.id)}>{t("Edit")}</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
