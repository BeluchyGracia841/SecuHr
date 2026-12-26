import { useEffect, useState } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { AuthCard } from "@/auth/auth-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { getApiErrorMessage } from "@/lib/api-error"
import { authService } from "@/service/auth-service"

/** Opened from the invitation link: the guest picks a username and a password. */
export default function RegisterPage() {
  const { t } = useTranslation(["modules", "common"])
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const code = Number(params.get("code"))
  const token = params.get("token") ?? ""
  const [valid, setValid] = useState<boolean | null>(null)
  const [form, setForm] = useState({ username: "", password: "", confirm: "" })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    authService.checkInvitation(code, token).then(setValid).catch(() => setValid(false))
  }, [code, token])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (form.password !== form.confirm) return setError(t("Les deux mots de passe sont différents."))
    setSaving(true)
    setError(null)
    try {
      await authService.register(code, token, form.username.trim(), form.password)
      await authService.login(form.username.trim(), form.password)
      navigate("/dashboard")
    } catch (err) {
      setError(getApiErrorMessage(err, t("L'inscription a échoué. Réessayez.")))
      setSaving(false)
    }
  }

  const field = (name: keyof typeof form, label: string, type: string, autoComplete: string) => (
    <div className="space-y-2">
      <Label htmlFor={name}>{t(label)}</Label>
      <Input id={name} type={type} required autoComplete={autoComplete} value={form[name]}
        onChange={(e) => setForm({ ...form, [name]: e.target.value })} />
    </div>
  )

  return (
    <AuthCard title={t("Créer votre compte")} description={t("Choisissez votre identifiant et votre mot de passe")}>
      {valid === null && <p className="text-center text-gray-600">{t("Vérification de l'invitation...")}</p>}
      {valid === false && (
        <div className="space-y-4 text-center">
          <p role="alert" className="text-red-600">{t("Cette invitation n'est pas valide ou a expiré. Demandez-en une nouvelle à votre administrateur.")}</p>
          <Link to="/auth/login" className="text-[#ff6600] underline">{t("Retour à la connexion")}</Link>
        </div>
      )}
      {valid && (
        <form onSubmit={submit} className="space-y-4">
          {field("username", "Identifiant", "text", "username")}
          {field("password", "Mot de passe", "password", "new-password")}
          {field("confirm", "Confirmez le mot de passe", "password", "new-password")}
          <p className="text-xs text-gray-500">{t("De 8 à 20 caractères, avec une majuscule, un chiffre et un symbole.")}</p>
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          <Button type="submit" className="w-full" disabled={saving}>{saving ? t("Enregistrement...") : t("Créer votre compte")}</Button>
        </form>
      )}
    </AuthCard>
  )
}
