export function parseDate(value) {
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(value)) return NaN
  const [day, month, year] = value.split('/').map(Number)
  const result = new Date(year, month - 1, day)
  return result.getMonth() === month - 1 && result.getDate() === day ? +result : NaN
}

export function inPeriod(day, period) {
  if (period === 'Todas') return true
  const time = parseDate(day)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const month = offset => +new Date(today.getFullYear(), today.getMonth() + offset, 1)
  if (period === 'Hoje') return time === +today
  if (period === 'Mês passado') return time >= month(-1) && time < month(0)
  if (period.includes(' – ')) {
    const [from, to] = period.split(' – ').map(parseDate)
    return time >= from && time <= to
  }
  if (time > today) return false
  if (['Semana', 'Esta semana'].includes(period))
    return time >= today.setDate(today.getDate() - (today.getDay() + 6) % 7)
  return time >= month(period === 'Últimos 3 meses' ? -2 : 0)
}
