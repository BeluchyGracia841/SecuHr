"use client"

import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertTriangle } from "lucide-react"

export default function RecoveryPage() {
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()

  const handleYes = () => {
    setIsLoading(true)
    setTimeout(() => {
      navigate("/auth/verify-code")
      setIsLoading(false)
    }, 500)
  }

  const handleNo = () => {
    navigate("/auth/login")
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-primary-bg)] p-4">
      <Card className="w-full max-w-md bg-[var(--color-light-bg)] text-[var(--color-text)] shadow-lg">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <AlertTriangle className="h-12 w-12 text-[var(--color-accent)]" />
          </div>
          <CardTitle className="text-xl font-bold">Erreur de connexion</CardTitle>
          <CardDescription className="text-gray-500">
            Nom d&apos;utilisateur ou mot de passe incorrect
          </CardDescription>
        </CardHeader>

        <CardContent className="text-center space-y-6">
          <p className="text-gray-600">
            Souhaitez-vous recevoir un code d&apos;accès par email ?
          </p>

          <div className="flex gap-4 justify-center">
            <Button
              onClick={handleYes}
              disabled={isLoading}
              className="px-8 bg-[var(--color-accent)] hover:bg-orange-500 text-white"
            >
              {isLoading ? "Envoi..." : "OUI"}
            </Button>

            <Button
              variant="outline"
              onClick={handleNo}
              disabled={isLoading}
              className="px-8 border border-[var(--color-text)] text-[var(--color-text)] hover:bg-gray-100"
            >
              NON
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
