import { useContext, useCallback } from 'react';
import { SesionContexto } from './SesionContexto';
import { peticionAlBackend } from '../servicios/api';

// Hook propio: devuelve una función para pedir al backend con el token de la sesión.
// Si el backend dice que la sesión ya no sirve, la cierra (y el router manda al login).
export function usePeticionConSesion() {
  const sesion = useContext(SesionContexto);
  const token = sesion.token;
  const cerrarSesion = sesion.cerrarSesion;

  const peticionConSesion = useCallback(async function (ruta, metodo, cuerpo) {
    try {
      const datos = await peticionAlBackend(ruta, metodo, cuerpo, token);
      return datos;
    } catch (fallo) {
      const tokenInvalido = fallo.status === 401;
      const cuentaDesactivada = fallo.status === 403 && fallo.message === 'Usuario desactivado.';

      if (tokenInvalido) {
        cerrarSesion('Tu sesión venció. Ingresá de nuevo.');
      }

      if (cuentaDesactivada) {
        cerrarSesion('Tu cuenta está desactivada. Consultá con el administrador.');
      }

      throw fallo;
    }
  }, [token, cerrarSesion]);

  return peticionConSesion;
}