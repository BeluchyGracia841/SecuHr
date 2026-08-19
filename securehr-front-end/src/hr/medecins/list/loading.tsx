"use client"

import { useTranslation } from "react-i18next"

export default function LoadingMedecins() {
  const { t } = useTranslation(["hrPeople", "common"])
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="h-10 w-10 mx-auto animate-spin rounded-full border-4 border-[#111827] border-t-transparent" />
        <p className="mt-3 text-sm text-gray-600">{t("Chargement des médecins…")}</p>
      </div>
    </div>
  )
}
