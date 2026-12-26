import axiosInstance from "@/api/axiosInstance"
import type { Option, Row } from "@/components/resource-page"

/** Choices read from a list endpoint. Pages are fetched until the list is whole. */
const from = (url: string, value: string, label: (row: Row) => string) => async (): Promise<Option[]> => {
  const all: Row[] = []
  for (let page = 1; ; page++) {
    const { data } = await axiosInstance.get(url, { params: { page, pageSize: 100 } })
    const items: Row[] = Array.isArray(data.data) ? data.data : data.data.items
    all.push(...items)
    if (Array.isArray(data.data) || items.length === 0 || all.length >= data.data.totalCount) break
  }
  return all.map((row) => ({ value: String(row[value]), label: label(row) }))
}

export const fixedOptions = (...values: string[]) => async (): Promise<Option[]> =>
  values.map((value) => ({ value, label: value }))

export const employeeOptions = from("/Employee", "empCode", (r) => `${r.empCode} - ${r.empLastname} ${r.empFirstname}`)
export const stationOptions = from("/Station", "scode", (r) => String(r.sname))
export const benefitOptions = from("/Benefit", "benefitCode", (r) => String(r.benefitName))
export const deductibleOptions = from("/Deductible", "deductCode", (r) => String(r.deductName))
export const loanOptions = from("/Loan", "slCode", (r) => String(r.slName))
export const leaveOptions = from("/Leave", "lvCode", (r) => String(r.lvName))
export const sanctionOptions = from("/Sanction", "sancCode", (r) => String(r.sancName))
export const scheduleOptions = from("/Schedule", "schedName", (r) => String(r.schedName))
