"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { ArrowLeft, Loader2, Play, CheckCircle2, AlertCircle, Plus, Eye } from "lucide-react"
import { systemSettingsService, type MaintenanceTask } from "@/service/system-settings-service"

export default function MaintenancePage() {
  const navigate = useNavigate()
  const [tasks, setTasks] = useState<MaintenanceTask[]>([])
  const [loading, setLoading] = useState(true)
  const [executing, setExecuting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedTask, setSelectedTask] = useState<MaintenanceTask | null>(null)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [showScheduleDialog, setShowScheduleDialog] = useState(false)
  const [scheduling, setScheduling] = useState(false)
  const [scheduleForm, setScheduleForm] = useState({ name: "", scheduledAt: "" })

  useEffect(() => {
    loadTasks()
    const interval = setInterval(loadTasks, 5000)
    return () => clearInterval(interval)
  }, [])

  const loadTasks = async () => {
    try {
      const taskList = await systemSettingsService.getMaintenanceTasks()
      setTasks(taskList)
      setError(null)
    } catch (err) {
      setError("Erreur lors du chargement des tâches de maintenance")
      console.error("Maintenance tasks load error:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleScheduleTask = async () => {
    if (!scheduleForm.name.trim() || !scheduleForm.scheduledAt) {
      setError("Veuillez indiquer un nom et une date pour la tâche")
      return
    }

    try {
      setScheduling(true)
      setError(null)
      await systemSettingsService.scheduleMaintenance(
        scheduleForm.name,
        new Date(scheduleForm.scheduledAt).toISOString(),
      )
      setShowScheduleDialog(false)
      setScheduleForm({ name: "", scheduledAt: "" })
      await loadTasks()
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      setError("Erreur lors de la planification de la tâche")
      console.error("Schedule task error:", err)
    } finally {
      setScheduling(false)
    }
  }

  const handleRunTask = async (taskId: number) => {
    try {
      setExecuting(true)
      setError(null)
      await systemSettingsService.runMaintenanceTask(taskId)
      await loadTasks()
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      setError("Erreur lors de l'exécution de la tâche")
      console.error("Run task error:", err)
    } finally {
      setExecuting(false)
    }
  }

  const handleViewDetails = async (task: MaintenanceTask) => {
    setSelectedTask(task)
    try {
      setDetailsLoading(true)
      const fresh = await systemSettingsService.getMaintainanceStatus(task.id)
      setSelectedTask(fresh)
    } catch (err) {
      console.error("Task status load error:", err)
    } finally {
      setDetailsLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-green-100 text-green-800">Complétée</Badge>
      case "pending":
        return <Badge className="bg-yellow-100 text-yellow-800">En attente</Badge>
      case "running":
        return <Badge className="bg-amber-100 text-amber-800">En cours</Badge>
      case "failed":
        return <Badge className="bg-red-100 text-red-800">Échec</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/settings/system-settings/list")}
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Maintenance Système</h1>
            <p className="text-gray-600 mt-1">Gérer les tâches de maintenance et d'optimisation</p>
          </div>
        </div>
        <Dialog open={showScheduleDialog} onOpenChange={setShowScheduleDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Planifier une Tâche
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Planifier une Tâche de Maintenance</DialogTitle>
              <DialogDescription>
                Entrez le nom de la tâche et la date d'exécution souhaitée
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <Label htmlFor="task-name">Nom de la Tâche</Label>
                <Input
                  id="task-name"
                  value={scheduleForm.name}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, name: e.target.value })}
                  placeholder="Ex: Nettoyage du cache"
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="task-scheduled-at">Date Planifiée</Label>
                <Input
                  id="task-scheduled-at"
                  type="datetime-local"
                  value={scheduleForm.scheduledAt}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, scheduledAt: e.target.value })}
                  className="mt-2"
                />
              </div>
              <div className="flex gap-3 justify-end pt-4">
                <Button
                  variant="outline"
                  onClick={() => setShowScheduleDialog(false)}
                >
                  Annuler
                </Button>
                <Button
                  onClick={handleScheduleTask}
                  disabled={scheduling}
                >
                  {scheduling && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Planifier
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Messages */}
      {success && (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="pt-6 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-600" />
            <span className="text-green-800">Tâche exécutée avec succès</span>
          </CardContent>
        </Card>
      )}

      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <span className="text-red-800">{error}</span>
          </CardContent>
        </Card>
      )}

      {/* Tasks List */}
      <Card>
        <CardHeader>
          <CardTitle>Tâches de Maintenance</CardTitle>
          <CardDescription>Liste des tâches disponibles et leur statut</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin" />
            </div>
          ) : tasks.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>Aucune tâche de maintenance disponible</p>
            </div>
          ) : (
            <div className="space-y-4">
              {tasks.map((task) => (
                <Card key={task.id} className="border-gray-200">
                  <CardContent className="pt-6">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold text-gray-900">{task.name}</h3>
                          <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                        </div>
                        <div className="flex gap-2">
                          {getStatusColor(task.status)}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleViewDetails(task)}
                          >
                            <Eye className="w-3 h-3 mr-1" />
                            Détails
                          </Button>
                          {task.status === "pending" && (
                            <Button
                              size="sm"
                              onClick={() => handleRunTask(task.id)}
                              disabled={executing}
                            >
                              {executing && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                              <Play className="w-3 h-3 mr-1" />
                              Exécuter
                            </Button>
                          )}
                        </div>
                      </div>

                      {task.status === "running" && (
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>Progression</span>
                            <span>{task.progress}%</span>
                          </div>
                          <Progress value={task.progress} className="h-2" />
                        </div>
                      )}

                      <div className="grid grid-cols-3 gap-2 text-sm text-gray-600">
                        {task.scheduledAt && (
                          <div>
                            <p className="text-gray-500">Programmée pour</p>
                            <p>{new Date(task.scheduledAt).toLocaleString()}</p>
                          </div>
                        )}
                        {task.startedAt && (
                          <div>
                            <p className="text-gray-500">Démarrée</p>
                            <p>{new Date(task.startedAt).toLocaleString()}</p>
                          </div>
                        )}
                        {task.completedAt && (
                          <div>
                            <p className="text-gray-500">Complétée</p>
                            <p>{new Date(task.completedAt).toLocaleString()}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Maintenance Info */}
      <Card className="border-amber-200 bg-amber-50">
        <CardHeader>
          <CardTitle className="text-amber-900">Tâches de Maintenance Courantes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-amber-800">
          <p>• <strong>Nettoyage du cache:</strong> Vide le cache système pour libérer de l'espace</p>
          <p>• <strong>Optimisation de base de données:</strong> Réorganise les index pour améliorer les performances</p>
          <p>• <strong>Suppression des journaux anciens:</strong> Supprime les journaux de plus de 90 jours</p>
          <p>• <strong>Vérification d'intégrité:</strong> Vérifie l'intégrité des données</p>
          <p>• <strong>Synchronisation:</strong> Synchronise les données en attente</p>
        </CardContent>
      </Card>

      {/* Task Details Dialog */}
      <Dialog open={!!selectedTask} onOpenChange={(open) => !open && setSelectedTask(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Détails de la Tâche</DialogTitle>
            <DialogDescription>Statut détaillé de la tâche de maintenance</DialogDescription>
          </DialogHeader>
          {detailsLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin" />
            </div>
          ) : selectedTask ? (
            <div className="space-y-3 py-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Nom</span>
                <span className="font-semibold">{selectedTask.name}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Statut</span>
                {getStatusColor(selectedTask.status)}
              </div>
              {selectedTask.status === "running" && (
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Progression</span>
                    <span>{selectedTask.progress}%</span>
                  </div>
                  <Progress value={selectedTask.progress} className="h-2" />
                </div>
              )}
              {selectedTask.scheduledAt && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Programmée pour</span>
                  <span>{new Date(selectedTask.scheduledAt).toLocaleString()}</span>
                </div>
              )}
              {selectedTask.startedAt && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Démarrée</span>
                  <span>{new Date(selectedTask.startedAt).toLocaleString()}</span>
                </div>
              )}
              {selectedTask.completedAt && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Complétée</span>
                  <span>{new Date(selectedTask.completedAt).toLocaleString()}</span>
                </div>
              )}
            </div>
          ) : null}
          <div className="flex justify-end pt-2">
            <Button variant="outline" onClick={() => setSelectedTask(null)}>
              Fermer
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
