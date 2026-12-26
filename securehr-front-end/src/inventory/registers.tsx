import type { ResourceConfig } from "@/components/resource-page"

const CATEGORIES = ["Arme à feu", "Munition", "Équipement", "Véhicule", "Matériel"].map((v) => ({ value: v, label: v }))

export const statusLogs: ResourceConfig = {
  title: "Journal des statuts", description: "Chaque changement de statut ou d'état du stock", url: "/Inventory/status-logs",
  rowKey: (r) => String(r.slCode), filter: { param: "category", options: CATEGORIES },
  columns: [{ key: "slDate", label: "Date", type: "datetime" }, { key: "slCategory", label: "Catégorie" },
    { key: "slDescription", label: "Description" }, { key: "slSerie", label: "Série" }, { key: "stlQty", label: "Quantité" },
    { key: "slStatus", label: "Statut" }, { key: "slCondition", label: "État" }, { key: "slComment", label: "Commentaire" }],
}

export const assignmentLogs: ResourceConfig = {
  title: "Journal des assignations", description: "Qui a reçu, transmis ou remis chaque article", url: "/Inventory/assignment-logs",
  rowKey: (r) => String(r.alCode), filter: { param: "category", options: CATEGORIES },
  columns: [{ key: "alDate", label: "Date", type: "datetime" }, { key: "consType", label: "Type" }, { key: "consName", label: "Consignataire" },
    { key: "alCategory", label: "Catégorie" }, { key: "alDescription", label: "Description" }, { key: "alSerie", label: "Série" },
    { key: "assQty", label: "Quantité" }, { key: "alCondition", label: "État" }, { key: "alStatus", label: "Statut" }],
}
