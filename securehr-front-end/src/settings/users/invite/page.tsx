"use client"
import { useNavigate, useSearchParams } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card"
import { Mail, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"

// L'invitation (user_invitation) a déjà été créée ET l'email déjà envoyé par le
// backend au moment de la soumission du formulaire précédent
// (AuthenticationService.SendInvitationAsync, appelé via POST /api/User/invite).
// Cet écran n'est donc qu'une confirmation - il ne refait pas d'appel API pour
// éviter l'erreur "Cet email est déjà utilisé" que renverrait une seconde invitation.
export default function InviteUserPage() {
  const navigate = useNavigate()
  const { t } = useTranslation(["settings", "common"])
  const [searchParams] = useSearchParams()
  const email = searchParams.get("email") || ""
  const firstName = searchParams.get("firstName") || ""
  const lastName = searchParams.get("lastName") || ""

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-6 py-8">
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-[#111827]">
              <Mail className="w-5 h-5 text-[#ff6600]" />
              {t("Invitation envoyée")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-start gap-3 bg-green-50 border border-green-200 rounded-lg p-4">
              <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5 shrink-0" />
              <p className="text-sm text-green-800">
                {t("Une invitation a été envoyée à")} <strong>{firstName} {lastName}</strong> ({email}). {t("Un email contenant un lien d'activation lui a été transmis.")}
              </p>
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
