import { useEffect, useState } from "react"
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { AuthCard } from "@/auth/auth-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { getApiErrorMessage } from "@/lib/api-error"
import { authService } from "@/service/auth-service"

const LIFETIME = 300

/** Signs in with the code received by email, or uses it to set a new password. */
export default function VerifyCodePage() {
  const { t } = useTranslation(["modules", "common"])
  const navigate = useNavigate()
  const email = (useLocation().state as { email?: string } | null)?.email
  const [left, setLeft] = useState(LIFETIME)
  const [code, setCode] = useState("")
  const [change, setChange] = useState(false)
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const end = Date.now() + LIFETIME * 1000
    const timer = setInterval(() => setLeft(Math.max(0, Math.round((end - Date.now()) / 1000))), 1000)
    return () => clearInterval(timer)
  }, [])

  if (!email) return <Navigate to="/auth/recovery" replace />

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (change && password !== confirm) return setError(t("Les deux mots de passe sont différents."))
    setBusy(true)
    setError(null)
    try {
      if (change) {
        await authService.resetPassword(email, code, password)
        navigate("/auth/login")
      } else {
        await authService.loginWithCode(email, code)
        navigate("/dashboard")
      }
    } catch (err) {
      setError(getApiErrorMessage(err, t("Code incorrect ou expiré.")))
      setBusy(false)
    }
  }

  return (
    <AuthCard title={t("Code de vérification")} description={t("Si {{email}} correspond à un compte actif, un code à 6 chiffres vient d'y être envoyé.", { email })}>
      <form onSubmit={submit} className="space-y-4">
        <p className="text-center text-sm text-gray-600">
          {left > 0
            ? t("Temps restant : {{time}}", { time: `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}` })
            : t("Ce code a expiré. Demandez-en un nouveau.")}
        </p>
        <div className="space-y-2">
          <Label htmlFor="code">{t("Code à 6 chiffres")}</Label>
          <Input id="code" inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6} required
            className="text-center text-lg font-bold tracking-[0.5em]" value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={change} onChange={(e) => setChange(e.target.checked)} />
          {t("Choisir un nouveau mot de passe")}
        </label>
        {change && (
          <>
            <div className="space-y-2">
              <Label htmlFor="password">{t("Nouveau mot de passe")}</Label>
              <Input id="password" type="password" required autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm">{t("Confirmez le mot de passe")}</Label>
              <Input id="confirm" type="password" required autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
            </div>
          </>
        )}
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <Button type="submit" className="w-full" disabled={busy || left === 0 || code.length !== 6}>
          {busy ? t("Vérification...") : change ? t("Changer le mot de passe") : t("Se connecter")}
        </Button>
        <p className="text-center text-sm"><Link to="/auth/recovery" className="text-[#ff6600] underline">{t("Demander un nouveau code")}</Link></p>
      </form>
    </AuthCard>
  )
}
