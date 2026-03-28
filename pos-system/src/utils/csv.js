export const downloadCSV = (data, filename) => {
  if (!data || !data.length) return

  const headers = Object.keys(data[0]).join(',')
  const rows = data.map(obj =>
    Object.values(obj).map(val => {
      const str = String(val).replace(/"/g, '""')
      return `"${str}"`
    }).join(',')
  )

  const csv = [headers, ...rows].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')

  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', filename)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }
}

export const parseCSV = (text) => {
  const lines = text.split(/\r?\n/)
  if (lines.length < 2) return []

  const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''))

  // Regex to handle commas inside quotes
  const regex = /,(?=(?:(?:[^"]*"){2})*[^"]*$)/

  return lines.slice(1)
    .filter(line => line.trim())
    .map(line => {
      const values = line.split(regex).map(v => v.trim().replace(/^"|"$/g, '').replace(/""/g, '"'))
      return headers.reduce((obj, header, i) => {
        obj[header] = values[i]
        return obj
      }, {})
    })
}
