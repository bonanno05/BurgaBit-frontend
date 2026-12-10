// backend no tiene un campo que diga "esto es un medallón", por eso se decide por el nombre,

export function esMedallon(nombre) {
  return nombre.toLowerCase().includes('medall');
}
