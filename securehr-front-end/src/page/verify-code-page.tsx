"use client"

import { useState, useEffect, useRef } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "../components/ui/button"
import { Input } from "../components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card"
import { Mail, Timer } from "lucide-react"
import { authService } from "../service/auth-service"

export default function VerifyCodePage() {
  const [code, setCode] = useState(["", "", "", "", "", ""])
  const [timeLeft, setTimeLeft] = useState(300)
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000)
      return () => clearTimeout(timer)
    } else {
      navigate("/auth/error?type=expired")
    }
  }, [timeLeft, navigate])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const handleInputChange = (index: number, value: string) => {
    if (value.length > 1) return
    if (value && !/^\d$/.test(value)) return

    const newCode = [...code]
    newCode[index] = value
    setCode(newCode)

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  const isFormValid = code.every((digit) => digit !== "")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isFormValid) return

    setIsLoading(true)
    const enteredCode = code.join("")

    try {
      const result = await authService.verifyCode("user@example.com", enteredCode)
      if (result.success && result.user) {
        localStorage.setItem("isAuthenticated", "true")
        localStorage.setItem("userEmail", result.user.email)
        navigate("/dashboard")
      } else {
        const errorType = result.error?.includes("expired") ? "expired" : "invalid"
        navigate(`/auth/error?type=${errorType}`)
      }
    } catch (error) {
      console.error("[v0] Code verification error:", error)
      navigate("/auth/error?type=invalid")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-primary-bg)] p-4">
      <Card className="w-full max-w-md bg-[var(--color-light-bg)] text-[var(--color-text)] shadow-lg">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Mail className="h-12 w-12 text-[var(--color-accent)]" />
          </div>
          <CardTitle className="text-xl font-bold">Code de vérification</CardTitle>
          <CardDescription className="text-gray-500">
            Saisissez le code à 6 chiffres envoyé par email
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="flex items-center justify-center mb-6 text-sm text-gray-600">
            <Timer className="h-4 w-4 mr-2 text-[var(--color-accent)]" />
            <span>Temps restant: {formatTime(timeLeft)}</span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex justify-center gap-3">
              {code.map((digit, index) => (
                <Input
                  key={index}
                  ref={(el) => {
                    inputRefs.current[index] = el
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleInputChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  className="w-12 h-12 text-center text-lg font-bold rounded-lg border border-gray-300 focus:border-[var(--color-accent)] focus:ring-2 focus:ring-[var(--color-accent)]"
                />
              ))}
            </div>

            <Button
              type="submit"
              className="w-full bg-[var(--color-accent)] hover:bg-orange-500 text-white font-semibold"
              disabled={!isFormValid || isLoading}
            >
              {isLoading ? "Vérification..." : "Connectez-vous"}
            </Button>
          </form>

          <div className="mt-4 text-center text-sm text-gray-500">
            Code à usage unique valable 5 minutes
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
