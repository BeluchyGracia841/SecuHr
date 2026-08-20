"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Loader2, Plus, Mail, MailOpen, Trash2, Send, AlertCircle } from "lucide-react"
import {
  getInbox,
  getSentMessages,
  getMessageById,
  sendMessage,
  deleteMessage,
  type Message,
} from "@/service/communication-service"
import { getUsers, type UserInfo } from "@/service/user-service"
import { authService } from "@/service/auth-service"
import { useTranslation } from "react-i18next"

export default function MessagesPage() {
  const { t } = useTranslation(["communication", "common"])
  const navigate = useNavigate()
  const currentUsername = authService.getCurrentUser()?.username

  const [inbox, setInbox] = useState<Message[]>([])
  const [sent, setSent] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [selected, setSelected] = useState<Message | null>(null)

  const [showCompose, setShowCompose] = useState(false)
  const [users, setUsers] = useState<UserInfo[]>([])
  const [form, setForm] = useState({ recipientUsername: "", subject: "", body: "" })
  const [sending, setSending] = useState(false)
  const [composeError, setComposeError] = useState<string | null>(null)

  useEffect(() => {
    loadMessages()
  }, [])

  const loadMessages = async () => {
    try {
      setLoading(true)
      setError(null)
      const [inboxData, sentData] = await Promise.all([getInbox(), getSentMessages()])
      setInbox(inboxData)
      setSent(sentData)
    } catch (err) {
      console.error("Messages load error:", err)
      setError(t("Impossible de charger les messages."))
    } finally {
      setLoading(false)
    }
  }

  const openComposeDialog = async () => {
    setShowCompose(true)
    setComposeError(null)
    if (users.length === 0) {
      try {
        const list = await getUsers()
        setUsers(list.filter((u) => u.username !== currentUsername))
      } catch (err) {
        console.error("Users load error:", err)
      }
    }
  }

  const handleOpenMessage = async (message: Message) => {
    setSelected(message)
    if (!message.isRead && message.recipientUsername === currentUsername) {
      try {
        const fresh = await getMessageById(message.id)
        setSelected(fresh)
        setInbox((prev) => prev.map((m) => (m.id === fresh.id ? fresh : m)))
      } catch (err) {
        console.error("Message read error:", err)
      }
    }
  }

  const handleSend = async () => {
    if (!form.recipientUsername || !form.subject.trim() || !form.body.trim()) {
      setComposeError(t("Veuillez remplir tous les champs."))
      return
    }
    try {
      setSending(true)
      setComposeError(null)
      await sendMessage(form)
      setShowCompose(false)
      setForm({ recipientUsername: "", subject: "", body: "" })
      await loadMessages()
    } catch (err) {
      console.error("Send message error:", err)
      setComposeError(t("Erreur lors de l'envoi du message."))
    } finally {
      setSending(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!window.confirm(t("Supprimer ce message ? Cette action est irréversible."))) return
    try {
      await deleteMessage(id)
      setSelected(null)
      await loadMessages()
    } catch (err) {
      console.error("Delete message error:", err)
    }
  }

  const unreadCount = inbox.filter((m) => !m.isRead).length

  const renderMessageList = (messages: Message[], isInbox: boolean) => {
    if (messages.length === 0) {
      return <div className="text-center py-8 text-gray-500">{t("Aucun message")}</div>
    }
    return (
      <div className="space-y-2">
        {messages.map((m) => (
          <button
            key={m.id}
            onClick={() => handleOpenMessage(m)}
            className={`w-full text-left p-4 rounded-lg border transition-colors hover:bg-gray-50 ${
              isInbox && !m.isRead ? "bg-amber-50 border-amber-200" : "border-gray-200"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                {isInbox && !m.isRead ? (
                  <Mail className="w-4 h-4 text-amber-600 shrink-0" />
                ) : (
                  <MailOpen className="w-4 h-4 text-gray-400 shrink-0" />
                )}
                <span className="font-semibold truncate">
                  {isInbox ? m.senderName : m.recipientName}
                </span>
              </div>
              <span className="text-xs text-gray-500 whitespace-nowrap">
                {new Date(m.createdAt).toLocaleString()}
              </span>
            </div>
            <p className="text-sm font-medium mt-1 truncate">{m.subject}</p>
            <p className="text-sm text-gray-600 truncate">{m.body}</p>
          </button>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{t("Messages")}</h1>
            <p className="text-gray-600 mt-1">{t("Messagerie interne entre utilisateurs")}</p>
          </div>
        </div>
        <Dialog open={showCompose} onOpenChange={setShowCompose}>
          <DialogTrigger asChild>
            <Button onClick={openComposeDialog}>
              <Plus className="w-4 h-4 mr-2" />
              {t("Nouveau Message")}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t("Nouveau Message")}</DialogTitle>
              <DialogDescription>{t("Envoyer un message interne à un utilisateur")}</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <Label htmlFor="recipient">{t("Destinataire")}</Label>
                <select
                  id="recipient"
                  value={form.recipientUsername}
                  onChange={(e) => setForm({ ...form, recipientUsername: e.target.value })}
                  className="mt-2 w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="">{t("Sélectionner un utilisateur")}</option>
                  {users.map((u) => (
                    <option key={u.username} value={u.username}>
                      {u.firstName} {u.lastName} ({u.username})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="subject">{t("Sujet")}</Label>
                <Input
                  id="subject"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="body">{t("Message")}</Label>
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
                <Button onClick={handleSend} disabled={sending}>
                  {sending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
                  {t("Envoyer")}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <span className="text-red-800">{error}</span>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <Tabs defaultValue="inbox">
            <TabsList>
              <TabsTrigger value="inbox">
                {t("Boîte de réception")}
                {unreadCount > 0 && <Badge className="ml-2 bg-amber-600">{unreadCount}</Badge>}
              </TabsTrigger>
              <TabsTrigger value="sent">{t("Envoyés")}</TabsTrigger>
            </TabsList>
            <TabsContent value="inbox" className="mt-4">
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin" />
                </div>
              ) : (
                renderMessageList(inbox, true)
              )}
            </TabsContent>
            <TabsContent value="sent" className="mt-4">
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin" />
                </div>
              ) : (
                renderMessageList(sent, false)
              )}
            </TabsContent>
          </Tabs>
        </CardHeader>
        <CardContent />
      </Card>

      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent>
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>{selected.subject}</DialogTitle>
                <DialogDescription>
                  {t("De")} {selected.senderName} {t("à")} {selected.recipientName} —{" "}
                  {new Date(selected.createdAt).toLocaleString()}
                </DialogDescription>
              </DialogHeader>
              <p className="text-sm whitespace-pre-wrap py-4">{selected.body}</p>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="destructive" size="sm" onClick={() => handleDelete(selected.id)}>
                  <Trash2 className="w-4 h-4 mr-2" />
                  {t("Supprimer")}
                </Button>
                <Button variant="outline" onClick={() => setSelected(null)}>
                  {t("Fermer")}
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
