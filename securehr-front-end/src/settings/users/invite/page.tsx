"use client"
import { Navigate, useLocation, useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card"
import { Mail, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

// L'invitation est déjà créée par le formulaire précédent : cet écran donne le
// résultat, et le lien à transmettre quand l'email n'a pas pu partir.
export default function InviteUserPage() {
  const navigate = useNavigate()
  const { t } = useTranslation(["settings", "common"])
  const invitation = useLocation().state as { email: string; name: string; emailSent: boolean; inviteLink: string } | null
  if (!invitation) return <Navigate to="/settings/users/list" replace />
  const { email, name, emailSent, inviteLink } = invitation

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-6 py-8">
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-[#111827]">
              <Mail className="w-5 h-5 text-[#ff6600]" />
              {emailSent ? t("Invitation envoyée") : t("Invitation créée", { ns: "modules" })}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-start gap-3 bg-green-50 border border-green-200 rounded-lg p-4">
              <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5 shrink-0" />
              <p className="text-sm text-green-800">
                {emailSent ? (
                  <>
                    {t("Une invitation a été envoyée à")} <strong>{name}</strong> ({email}).{" "}
                    {t("Un email contenant un lien d'activation lui a été transmis.")}
                  </>
                ) : (
                  t("L'email n'a pas pu partir. Transmettez vous-même ce lien à {{name}} :", { ns: "modules", name })
                )}
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-sm text-gray-600">{t("Lien d'inscription, valable 7 jours", { ns: "modules" })}</p>
              <div className="flex gap-2">
                <Input readOnly value={inviteLink} onFocus={(e) => e.target.select()} aria-label={t("Lien d'inscription, valable 7 jours", { ns: "modules" })} />
                <Button variant="outline" onClick={() => navigator.clipboard.writeText(inviteLink)}>{t("Copier", { ns: "modules" })}</Button>
              </div>
            </div>

            <div className="flex gap-4 pt-2">
              <Button
                onClick={() => navigate("/settings/users/list")}
                className="flex-1 bg-[#111827] hover:bg-[#111827]/90"
              >
                {t("Retour à la liste des utilisateurs")}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
