import type { ResourceConfig } from "@/components/resource-page"
import { fixedOptions, scheduleOptions } from "@/lib/form-options"

export const overtimes: ResourceConfig = {
  title: "Heures supplémentaires", description: "À partir de combien d'heures et à quel taux elles sont payées", url: "/Overtime",
  rowKey: (r) => String(r.otAbrev),
  columns: [{ key: "otAbrev", label: "Abréviation" }, { key: "otDesc", label: "Description" }, { key: "scheduleName", label: "Horaire" },
    { key: "otFreq", label: "Fréquence" }, { key: "otAppTime", label: "Après (heures)" }, { key: "otRate", label: "Taux" }],
  form: {
    permission: "settingsWrite", editUrl: (r) => `/Overtime/${encodeURIComponent(String(r.otAbrev))}`,
    fields: [{ name: "otAbrev", label: "Abréviation", required: true, createOnly: true }, { name: "otDesc", label: "Description", required: true },
      { name: "scheduleName", label: "Horaire", type: "select", required: true, options: scheduleOptions },
      { name: "otFreq", label: "Fréquence", type: "select", required: true, options: fixedOptions("chaque jour", "chaque semaine") },
      { name: "otAppTime", label: "Après (heures)", type: "number", required: true },
      { name: "otRate", label: "Taux", type: "number", required: true, defaultValue: "1.5" }, { name: "otComment", label: "Commentaire" }],
  },
  actions: [{ label: "Effacer", method: "delete", permission: "superAdminOnly", danger: true, confirm: "Effacer cet élément ?",
    url: (r) => `/Overtime/${encodeURIComponent(String(r.otAbrev))}` }],
}
