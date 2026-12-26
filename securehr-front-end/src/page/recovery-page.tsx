import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { AuthCard } from "@/auth/auth-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { getApiErrorMessage } from "@/lib/api-error"
import { authService } from "@/service/auth-service"

/** Forgotten access: the user asks for a one-time code by email. */
export default function RecoveryPage() {
  const { t } = useTranslation(["modules", "common"])
  const navigate = useNavigate()
  const [email, setEmail] = useState("")
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSending(true)
    setError(null)
    try {
      await authService.forgotPassword(email.trim())
      navigate("/auth/verify-code", { state: { email: email.trim() } })
    } catch (err) {
      setError(getApiErrorMessage(err, t("L'envoi a échoué. Réessayez.")))
      setSending(false)
    }
  }

  return (
    <AuthCard title={t("Accès oublié")} description={t("Recevez un code d'accès par email")}>
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">{t("Votre email")}</Label>
          <Input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <Button type="submit" className="w-full" disabled={sending}>{sending ? t("Envoi...") : t("Envoyer le code")}</Button>
        <p className="text-center text-sm"><Link to="/auth/login" className="text-[#ff6600] underline">{t("Retour à la connexion")}</Link></p>
      </form>
    </AuthCard>
  )
}
