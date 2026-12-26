"use client";
import type React from "react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { authService } from "@/service/auth-service";
import logo from "@/assets/SecuHR-logo.png";
import { getApiErrorData, getApiErrorStatus } from "@/lib/api-error"

export default function LoginPage() {
  const { t } = useTranslation("auth");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const isFormValid = username.trim() !== "" && password.trim() !== "";

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;
    setIsLoading(true);
    setError(null);

    try {
      await authService.login(username, password);
      navigate("/dashboard");
    } catch (err) {
      const message =
        getApiErrorData(err)?.message ||
        (getApiErrorStatus(err) === 401
          ? t("Identifiant ou mot de passe incorrect.")
          : t("Impossible de se connecter au serveur. Réessayez."));
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-amber-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md relative">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <img
              src={logo}
              alt="logo"
              className="w-40 h-20 object-contain bg-transparent"
            />
          </div>
          <CardTitle className="text-2xl font-bold text-gray-900">
            {t("Système RH SecuHR")}
          </CardTitle>
          <CardDescription className="text-gray-600">
            {t("Interface d'accès des gestionnaires")}
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">{t("Identifiant")}</Label>
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={t("Saisissez votre identifiant")}
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">{t("Mot de passe")}</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t("Saisissez votre mot de passe")}
                className="w-full"
              />
            </div>

            {error && (
              <p className="text-sm text-red-600 text-center">{error}</p>
            )}

            <Button
              type="submit"
              className="w-full"
              disabled={!isFormValid || isLoading}
            >
              {isLoading ? t("Connexion...") : t("Connectez-vous")}
            </Button>
            <p className="text-center text-sm">
              <Link to="/auth/recovery" className="text-[#ff6600] underline">
                {t("Accès oublié ?")}
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
