// Fechas de funciones: llegan como "YYYY-MM-DD" y se interpretan en hora local.
// new Date("2026-12-05") las toma en UTC y en Colombia muestra el día anterior.
const toLocalDate = (date: string) => {
  const [year, month, day] = date.split('T')[0].split('-').map(Number);
  return new Date(year, month - 1, day);
};

/** La fecha de hoy más los días indicados, como "YYYY-MM-DD". */
export const isoDay = (daysFromToday = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
};

/** "hoy", "mañana" o el día de la semana abreviado. */
export const shortDay = (date: string) => {
  if (date === isoDay()) return 'hoy';
  if (date === isoDay(1)) return 'mañana';
  return toLocalDate(date).toLocaleDateString('es-CO', { weekday: 'short' }).replace('.', '');
};

/** "5 dic" */
export const dayAndMonth = (date: string) =>
  toLocalDate(date).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' }).replace(/ de |\./g, ' ').trim();

/** "sábado, 5 de diciembre" */
export const longDay = (date: string) =>
  toLocalDate(date).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });

/** "5/12/2026" */
export const numericDay = (date: string) => toLocalDate(date).toLocaleDateString('es-CO');
