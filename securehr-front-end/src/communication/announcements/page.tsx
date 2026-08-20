"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Loader2, Plus, Megaphone, Trash2, EyeOff, Eye, AlertCircle } from "lucide-react"
import {
  getAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  type Announcement,
} from "@/service/communication-service"
import { getBranches, type Branch } from "@/service/branch-service"
import { authService } from "@/service/auth-service"
import { useTranslation } from "react-i18next"

export default function AnnouncementsPage() {
  const { t } = useTranslation(["communication", "common"])
  const navigate = useNavigate()
  const canManage = authService.getCurrentUser()?.userRole !== "user"

  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showInactive, setShowInactive] = useState(false)

  const [branches, setBranches] = useState<Branch[]>([])
  const [showCompose, setShowCompose] = useState(false)
  const [form, setForm] = useState({ title: "", body: "", branchId: "" })
  const [saving, setSaving] = useState(false)
  const [composeError, setComposeError] = useState<string | null>(null)

  useEffect(() => {
    loadAnnouncements()
  }, [showInactive])

  const loadAnnouncements = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await getAnnouncements({ activeOnly: !showInactive })
      setAnnouncements(data)
    } catch (err) {
      console.error("Announcements load error:", err)
      setError(t("Impossible de charger les annonces."))
    } finally {
      setLoading(false)
    }
  }

  const openComposeDialog = async () => {
    setShowCompose(true)
    setComposeError(null)
    if (branches.length === 0) {
      try {
        setBranches(await getBranches())
      } catch (err) {
        console.error("Branches load error:", err)
      }
    }
  }

  const handleCreate = async () => {
    if (!form.title.trim() || !form.body.trim()) {
      setComposeError(t("Veuillez indiquer un titre et un contenu."))
      return
    }
    try {
      setSaving(true)
      setComposeError(null)
      await createAnnouncement({
        title: form.title,
        body: form.body,
        branchId: form.branchId ? Number(form.branchId) : undefined,
      })
      setShowCompose(false)
      setForm({ title: "", body: "", branchId: "" })
      await loadAnnouncements()
    } catch (err) {
      console.error("Create announcement error:", err)
      setComposeError(t("Erreur lors de la publication de l'annonce."))
    } finally {
      setSaving(false)
    }
  }

  const handleToggleActive = async (announcement: Announcement) => {
    try {
      await updateAnnouncement(announcement.id, { isActive: !announcement.isActive })
      await loadAnnouncements()
    } catch (err) {
      console.error("Toggle announcement error:", err)
    }
  }

  const handleDelete = async (id: number) => {
    if (!window.confirm(t("Supprimer cette annonce ? Cette action est irréversible."))) return
    try {
      await deleteAnnouncement(id)
      await loadAnnouncements()
    } catch (err) {
      console.error("Delete announcement error:", err)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{t("Annonces")}</h1>
            <p className="text-gray-600 mt-1">{t("Communications diffusées à l'ensemble ou à une branche")}</p>
          </div>
        </div>
        {canManage && (
          <Dialog open={showCompose} onOpenChange={setShowCompose}>
            <DialogTrigger asChild>
              <Button onClick={openComposeDialog}>
                <Plus className="w-4 h-4 mr-2" />
                {t("Nouvelle Annonce")}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t("Nouvelle Annonce")}</DialogTitle>
                <DialogDescription>{t("Publier une annonce globale ou ciblée sur une branche")}</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div>
                  <Label htmlFor="title">{t("Titre")}</Label>
                  <Input
                    id="title"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="branch">{t("Branche ciblée")}</Label>
                  <select
                    id="branch"
                    value={form.branchId}
                    onChange={(e) => setForm({ ...form, branchId: e.target.value })}
                    className="mt-2 w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                  >
                    <option value="">{t("Toutes les branches (globale)")}</option>
                    {branches.map((b) => (
                      <option key={b.branchId} value={b.branchId}>
                        {b.branchName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label htmlFor="body">{t("Contenu")}</Label>
                  <Textarea
                    id="body"
                    rows={5}
                    value={form.body}
                    onChange={(e) => setForm({ ...form, body: e.target.value })}
                    className="mt-2"
                  />
                </div>
                {composeError && <p className="text-sm text-red-600">{composeError}</p>}
                <div className="flex gap-3 justify-end pt-2">
                  <Button variant="outline" onClick={() => setShowCompose(false)}>
                    {t("Annuler")}
                  </Button>
                  <Button onClick={handleCreate} disabled={saving}>
                    {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    {t("Publier")}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <span className="text-red-800">{error}</span>
          </CardContent>
        </Card>
      )}

      {canManage && (
        <div className="flex justify-end">
          <Button variant="outline" size="sm" onClick={() => setShowInactive((v) => !v)}>
            {showInactive ? t("Masquer les annonces désactivées") : t("Afficher les annonces désactivées")}
          </Button>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
      ) : announcements.length === 0 ? (
        <Card>
          <CardContent className="text-center py-8 text-gray-500">{t("Aucune annonce pour le moment")}</CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {announcements.map((a) => (
            <Card key={a.id} className={!a.isActive ? "opacity-60" : ""}>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <Megaphone className="w-5 h-5 text-amber-600" />
                    <CardTitle>{a.title}</CardTitle>
                    {!a.isActive && <Badge variant="secondary">{t("Désactivée")}</Badge>}
                    {a.branchName ? (
                      <Badge className="bg-purple-100 text-purple-800">{a.branchName}</Badge>
                    ) : (
                      <Badge className="bg-gray-100 text-gray-800">{t("Globale")}</Badge>
                    )}
                  </div>
                  {canManage && (
                    <div className="flex gap-2 shrink-0">
                      <Button size="sm" variant="outline" onClick={() => handleToggleActive(a)}>
                        {a.isActive ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => handleDelete(a.id)}>
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  )}
                </div>
                <CardDescription>
                  {t("Par")} {a.authorName} — {new Date(a.publishedAt ?? a.createdAt).toLocaleString()}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{a.body}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
