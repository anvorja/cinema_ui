/** "$ 20.000". Vacío mientras no se conoce el precio. */
export const formatCOP = (amount?: number) =>
  amount === undefined
    ? ''
    : new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(amount);
