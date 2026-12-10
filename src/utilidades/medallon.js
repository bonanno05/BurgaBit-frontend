
// backend no tiene un campo que diga "esto es un medallón", por eso se decide por el nombre,

export function esMedallon(nombre) {
  return nombre.toLowerCase().includes('medall');
}


// Si dice pollo es de pollo, cualquier otro medallón se toma como de carne.
export function tipoDeMedallon(nombre) {
  if (esMedallon(nombre) === false) {
    return null;
  }
  if (nombre.toLowerCase().includes('pollo')) {
    return 'pollo';
  }
  return 'carne';
}
