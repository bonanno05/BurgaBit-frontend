// Pantalla a la que va cada rol después de loguearse
export function inicioSegunRol(rol) {
  let ruta = '/bienvenida';
  if (rol === 'cliente') {
    ruta = '/armar';
  } else if (rol === 'cocinero') {
    ruta = '/cocina';
  } else if (rol === 'administrador') {
    ruta = '/admin';
  }
  return ruta;
}