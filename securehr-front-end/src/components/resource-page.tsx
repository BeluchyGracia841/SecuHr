import { useCallback, useEffect, useState, type ReactNode } from "react"
import { useTranslation } from "react-i18next"
import { ChevronLeft, ChevronRight, Download, Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react"
import axiosInstance from "@/api/axiosInstance"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { getApiErrorMessage } from "@/lib/api-error"
import type { Permission } from "@/lib/access-control"
import { allowed } from "@/lib/allowed"
import { downloadCsv } from "@/lib/csv"

export type Row = Record<string, unknown>
export interface Option { value: string; label: string }

export interface Column {
  key: string
  label: string
  type?: "date" | "datetime" | "money" | "boolean"
  render?: (row: Row) => ReactNode
}

export interface Field {
  name: string
  label: string
  type?: "text" | "number" | "date" | "select" | "checkbox"
  required?: boolean
  defaultValue?: string | boolean
  options?: () => Promise<Option[]>
  /** Asked when creating only: the key of the record, for instance. */
  createOnly?: boolean
}

export interface RowAction {
  label: string
  method?: "post" | "delete"
  url: (row: Row) => string
  show?: (row: Row) => boolean
  permission: Permission
  confirm?: string
  danger?: boolean
}

export interface ResourceConfig {
  title: string
  description: string
  url: string
  /** Sent with every read, to narrow the list to one employee for instance. */
  params?: Record<string, string>
  rowKey: (row: Row) => string
  columns: Column[]
  filter?: { param: string; options: Option[] }
  form?: {
    fields: Field[]
    permission: Permission
    /** Values sent on top of what the form asks. */
    fixed?: Row
    /** Absent when a record cannot be changed once created. */
    editUrl?: (row: Row) => string
    editMethod?: "put" | "post"
  }
  actions?: RowAction[]
  toolbar?: (reload: () => void) => ReactNode
  /** Inside another page: no large title. */
  embedded?: boolean
}

const PAGE_SIZE = 20

const display = (row: Row, column: Column, yes: string, no: string): string => {
  const value = row[column.key]
  if (value === null || value === undefined || value === "") return "-"
  switch (column.type) {
    case "date": return new Date(String(value)).toLocaleDateString("fr-FR")
    case "datetime": return new Date(String(value)).toLocaleString("fr-FR")
    case "money": return Number(value).toLocaleString("fr-FR", { minimumFractionDigits: 2 })
    case "boolean": return value ? yes : no
    default: return String(value)
  }
}

/**
 * One list screen, described rather than written: reading, search, filter,
 * paging, CSV export, and the form and actions the signed-in role may use.
 */
export function ResourcePage({ config }: { config: ResourceConfig }) {
  const { t } = useTranslation(["modules", "common"])
  const [rows, setRows] = useState<Row[]>([])
  const [total, setTotal] = useState(0)
  const [paged, setPaged] = useState(false)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [editing, setEditing] = useState<Row | "new" | null>(null)

  const { url, filter: filterDef } = config
  const fixedParams = JSON.stringify(config.params ?? {})
  const filterParam = filterDef?.param

  const fetchPage = useCallback(
    async (wanted: number, pageSize: number) => {
      const { data } = await axiosInstance.get(url, {
        params: {
          ...JSON.parse(fixedParams), page: wanted, pageSize, search: query,
          ...(filterParam && filter ? { [filterParam]: filter } : {}),
        },
      })
      // Some lists come whole, others by page.
      return Array.isArray(data.data)
        ? { items: data.data as Row[], total: data.data.length as number, paged: false }
        : { items: data.data.items as Row[], total: data.data.totalCount as number, paged: true }
    },
    [url, fixedParams, query, filter, filterParam],
  )

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const result = await fetchPage(page, PAGE_SIZE)
      setRows(result.items)
      setTotal(result.total)
      setPaged(result.paged)
      setError(null)
    } catch (err) {
      setError(getApiErrorMessage(err, t("Impossible de charger les données.")))
    } finally {
      setLoading(false)
    }
  }, [fetchPage, page, t])

  useEffect(() => { void load() }, [load])

  // Waits for the end of the typing before asking the server.
  useEffect(() => {
    const timer = setTimeout(() => { setQuery(search.trim()); setPage(1) }, 350)
    return () => clearTimeout(timer)
  }, [search])

  const exportCsv = async () => {
    try {
      const all: Row[] = []
      for (let wanted = 1; ; wanted++) {
        const result = await fetchPage(wanted, 100)
        all.push(...result.items)
        if (!result.paged || result.items.length === 0 || all.length >= result.total) break
      }
      downloadCsv(config.title, config.columns.map((c) => t(c.label)),
        all.map((row) => config.columns.map((c) => display(row, c, t("Oui"), t("Non")))))
    } catch (err) {
      setError(getApiErrorMessage(err, t("L'exportation a échoué.")))
    }
  }

  const run = async (action: RowAction, row: Row) => {
    if (action.confirm && !window.confirm(t(action.confirm))) return
    try {
      await axiosInstance.request({ method: action.method ?? "post", url: action.url(row) })
      await load()
    } catch (err) {
      setError(getApiErrorMessage(err, t("L'opération a échoué.")))
    }
  }

  const mayWrite = config.form !== undefined && allowed(config.form.permission)
  const actions = (config.actions ?? []).filter((a) => allowed(a.permission))
  const mayEdit = mayWrite && config.form?.editUrl !== undefined
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  return (
    <div className="space-y-4">
      {!config.embedded && (
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t(config.title)}</h1>
          <p className="text-gray-600">{t(config.description)}</p>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-48 flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder={t("Rechercher...")} aria-label={t("Rechercher...")} />
        </div>
        {filterDef && (
          <select className="h-9 rounded-md border bg-white px-3 text-sm" aria-label={t("Filtrer")}
            value={filter} onChange={(e) => { setFilter(e.target.value); setPage(1) }}>
            <option value="">{t("Tous")}</option>
            {filterDef.options.map((o) => <option key={o.value} value={o.value}>{t(o.label)}</option>)}
          </select>
        )}
        <Button variant="outline" onClick={exportCsv} disabled={rows.length === 0}>
          <Download className="mr-2 h-4 w-4" />{t("Exporter")}
        </Button>
        {config.toolbar?.(load)}
        {mayWrite && (
          <Button className="bg-[#ff6600] text-white hover:bg-[#e55a00]" onClick={() => setEditing("new")}>
            <Plus className="mr-2 h-4 w-4" />{t("Ajouter")}
          </Button>
        )}
      </div>

      {error && <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <Card>
        <CardContent className="overflow-x-auto p-0">
          <Table>
            <TableHeader>
              <TableRow>
                {config.columns.map((c) => <TableHead key={c.key}>{t(c.label)}</TableHead>)}
                {(mayEdit || actions.length > 0) && <TableHead className="text-right">{t("Actions")}</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={config.rowKey(row)}>
                  {config.columns.map((c) => (
                    <TableCell key={c.key}>{c.render ? c.render(row) : display(row, c, t("Oui"), t("Non"))}</TableCell>
                  ))}
                  {(mayEdit || actions.length > 0) && (
                    <TableCell className="space-x-1 whitespace-nowrap text-right">
                      {mayEdit && (
                        <Button size="sm" variant="ghost" aria-label={t("Modifier")} onClick={() => setEditing(row)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                      )}
                      {actions.filter((a) => a.show?.(row) ?? true).map((a) => (
                        <Button key={a.label} size="sm" variant="ghost" aria-label={t(a.label)}
                          className={a.danger ? "text-red-600" : ""} onClick={() => run(a, row)}>
                          {a.method === "delete" ? <Trash2 className="h-4 w-4" /> : t(a.label)}
                        </Button>
                      ))}
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {loading && <p className="flex justify-center p-6"><Loader2 className="h-5 w-5 animate-spin" /></p>}
          {!loading && rows.length === 0 && !error && (
            <p className="p-6 text-center text-gray-500">{t("Aucun élément à afficher.")}</p>
          )}
        </CardContent>
      </Card>

      {paged && total > PAGE_SIZE && (
        <div className="flex items-center justify-end gap-2 text-sm">
          <span>{t("Page {{page}} sur {{pages}}", { page, pages })}</span>
          <Button size="sm" variant="outline" disabled={page <= 1} aria-label={t("Page précédente")}
            onClick={() => setPage(page - 1)}><ChevronLeft className="h-4 w-4" /></Button>
          <Button size="sm" variant="outline" disabled={page >= pages} aria-label={t("Page suivante")}
            onClick={() => setPage(page + 1)}><ChevronRight className="h-4 w-4" /></Button>
        </div>
      )}

      {editing && config.form && (
        <ResourceForm config={config} row={editing === "new" ? null : editing}
          onClose={() => setEditing(null)} onSaved={() => { setEditing(null); void load() }} />
      )}
    </div>
  )
}

const startValue = (field: Field, row: Row | null): string | boolean => {
  const value = row?.[field.name]
  if (value === undefined || value === null) return field.defaultValue ?? (field.type === "checkbox" ? false : "")
  if (field.type === "checkbox") return Boolean(value)
  return field.type === "date" ? String(value).slice(0, 10) : String(value)
}

function ResourceForm({ config, row, onClose, onSaved }: {
  config: ResourceConfig
  row: Row | null
  onClose: () => void
  onSaved: () => void
}) {
  const { t } = useTranslation(["modules", "common"])
  const form = config.form!
  const [values, setValues] = useState<Record<string, string | boolean>>(() =>
    Object.fromEntries(form.fields.map((f) => [f.name, startValue(f, row)])))
  const [options, setOptions] = useState<Record<string, Option[]>>({})
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    form.fields.filter((f) => f.options).forEach((f) => {
      f.options!()
        .then((list) => setOptions((prev) => ({ ...prev, [f.name]: list })))
        .catch((err) => setError(getApiErrorMessage(err, t("Impossible de charger les choix."))))
    })
    // The fields are part of the page's description and do not change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(null)
    const body: Row = { ...(row && form.editMethod === "post" ? row : {}), ...form.fixed }
    for (const f of form.fields) {
      if (row && f.createOnly && form.editMethod !== "post") continue
      const value = values[f.name]
      body[f.name] = f.type === "number" ? (value === "" ? null : Number(value)) : value === "" ? null : value
    }
    try {
      if (row) await axiosInstance.request({ method: form.editMethod ?? "put", url: form.editUrl!(row), data: body })
      else await axiosInstance.post(config.url, body)
      onSaved()
    } catch (err) {
      setError(getApiErrorMessage(err, t("L'enregistrement a échoué. Vérifiez les champs.")))
      setSaving(false)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{t(config.title)} : {row ? t("Modifier") : t("Ajouter")}</DialogTitle></DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          {form.fields.map((f) => {
            const id = `field-${f.name}`
            const disabled = row !== null && f.createOnly
            const set = (value: string | boolean) => setValues((prev) => ({ ...prev, [f.name]: value }))
            if (f.type === "checkbox") {
              return (
                <label key={f.name} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={Boolean(values[f.name])} onChange={(e) => set(e.target.checked)} />
                  {t(f.label)}
                </label>
              )
            }
            return (
              <div key={f.name} className="space-y-1">
                <Label htmlFor={id}>{t(f.label)}{f.required && " *"}</Label>
                {f.type === "select" ? (
                  <select id={id} required={f.required} disabled={disabled} value={String(values[f.name])}
                    onChange={(e) => set(e.target.value)}
                    className="h-9 w-full rounded-md border bg-white px-3 text-sm disabled:opacity-60">
                    <option value="">{t("Spécifier")}</option>
                    {(options[f.name] ?? []).map((o) => <option key={o.value} value={o.value}>{t(o.label)}</option>)}
                  </select>
                ) : (
                  <Input id={id} type={f.type ?? "text"} step={f.type === "number" ? "any" : undefined}
                    min={f.type === "number" ? 0 : undefined} required={f.required} disabled={disabled}
                    value={String(values[f.name])} onChange={(e) => set(e.target.value)} />
                )}
              </div>
            )
          })}
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>{t("Annuler")}</Button>
            <Button type="submit" disabled={saving}>{saving ? t("Enregistrement...") : t("Enregistrer")}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
