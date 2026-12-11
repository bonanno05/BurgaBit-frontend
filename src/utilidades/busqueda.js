// Funciones para buscar texto en listas sin importar mayúsculas, tildes ni espacios de más.

export function normalizarTexto(texto) {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

// true si un usuario o el cliente de un pedido tiene lo buscado
// en su nombre, apellido o email. textoBuscado tiene que llegar ya normalizado.
// Si no hay búsqueda, coincide siempre.
// un pedido donde el cliente se borró de la base llega null, no coincide con ninguna búsqueda.
export function personaCoincide(persona, textoBuscado) {
  let resultado;
  if (textoBuscado === '') {
    resultado = true;
  } else if (persona === null || persona === undefined) {
    resultado = false;
  } else {
    const textoDeLaPersona = normalizarTexto(persona.nombre + ' ' + persona.apellido + ' ' + persona.email);
    resultado = textoDeLaPersona.includes(textoBuscado);
  }
  return resultado;
}

// Devuelve el elemento de la lista que tiene ese id, o null si no está.
export function buscarPorId(lista, id) {
  let resultado = null;
  for (const item of lista) {
    if (resultado === null && item._id === id) {
      resultado = item;
    }
  }
  return resultado;
}

// Devuelve una lista nueva donde el elemento con ese id tiene los cambios aplicados.
export function actualizarPorId(lista, id, cambios) {
  return lista.map(function (elemento) { return elemento._id === id ? {...elemento, ...cambios} : elemento; });
}