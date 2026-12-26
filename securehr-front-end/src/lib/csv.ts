/** Saves a blob under `name`, the way a click on a download link would. */
export const saveBlob = (blob: Blob, name: string): void => {
  const link = document.createElement("a")
  link.href = URL.createObjectURL(blob)
  link.download = name
  link.click()
  URL.revokeObjectURL(link.href)
}

// A leading =, +, - or @ would be run as a formula by Excel. A plain "-" or a
// negative number is harmless.
const cell = (value: string): string => {
  const safe = /^[=+\-@\t\r]/.test(value) && !/^-?[\d\s.,\u202f\u00a0]*$/.test(value) ? `'${value}` : value
  return `"${safe.replace(/"/g, '""')}"`
}

/** The byte order mark lets Excel read the accents; ";" is its French separator. */
export const downloadCsv = (title: string, headers: string[], rows: string[][]): void => {
  const text = [headers, ...rows].map((line) => line.map(cell).join(";")).join("\r\n")
  saveBlob(new Blob(["\ufeff" + text], { type: "text/csv;charset=utf-8" }),
    `${title.replace(/[^\p{L}\d]+/gu, "_")}_${new Date().toISOString().slice(0, 10)}.csv`)
}
