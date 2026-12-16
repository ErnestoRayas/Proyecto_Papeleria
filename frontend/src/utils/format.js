// One formatter instance for the whole app: creating Intl.NumberFormat per call is expensive.
const currency = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });

export const money = value => currency.format(value);

/** Lowercases and strips accents so searches match «lapiz» and «Lápiz». */
export const normalize = value => value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
