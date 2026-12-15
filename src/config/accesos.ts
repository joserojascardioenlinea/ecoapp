/**
 * Correos de Gmail con acceso para guardar y abrir estudios.
 * IMPORTANTE: si cambia esta lista, cambie también la de firestore.rules
 * (las reglas son las que realmente protegen los datos).
 */
export const CORREOS_AUTORIZADOS = [
  'jose.rojas.cardioenlinea@gmail.com',
  'dr.josemanuelrojas@gmail.com',
];

export const estaAutorizado = (email?: string | null) =>
  !!email && CORREOS_AUTORIZADOS.includes(email.toLowerCase());

/** Días que se conserva un estudio en curso sin cambios, y uno terminado. */
export const DIAS_EN_CURSO = 30;
export const DIAS_TERMINADO = 7;
