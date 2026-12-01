import { useState, useCallback } from 'react';
import { SesionContexto } from './SesionContexto';
// Los mismos roles que el modelo Usuario del backend
const ROLES_VALIDOS = ['cliente', 'cocinero', 'administrador'];

// Lee la parte del medio del JWT (los datos) y la convierte en objeto
// No verifica la firma: eso solo lo puede hacer el backend, que tiene el secreto
function leerDatosDelToken(token) {
  try {
    const partes = token.split('.');
    const datosEnBase64 = partes[1].replace(/-/g, '+').replace(/_/g, '/');
    const datosEnTexto = atob(datosEnBase64);
    return JSON.parse(datosEnTexto);
  } catch {
    return null;
  }
}

// Al arrancar la app, devuelve el token guardado solo si existe, no venció y tiene un rol conocido
function buscarTokenGuardado() {
  const token = localStorage.getItem('token');

  if (token === null) {
    return null;
  }

  const datos = leerDatosDelToken(token);

  if (datos === null) {
    localStorage.removeItem('token');
    return null;
  }

  const ahoraEnSegundos = Date.now() / 1000;

  if (datos.exp < ahoraEnSegundos) {
    localStorage.removeItem('token');
    return null;
  }

  
  // Un rol que no existe solo puede venir de un token modificado a mano y no sirve
  if (ROLES_VALIDOS.includes(datos.rol) === false) {
    localStorage.removeItem('token');
    return null;
  }

  return token;
}

export function SesionProveedor(props) {
  const [token, setToken] = useState(buscarTokenGuardado);

  // Mensaje para el Login cuando la sesión se cerró sola, puede ser por token vencido o cuenta desactivada
  const [avisoSesion, setAvisoSesion] = useState('');

  let rol = null;
  let idUsuario = null;
  if (token !== null) {
    const datos = leerDatosDelToken(token);
    rol = datos.rol;
    idUsuario = datos.id;
  }

  const guardarSesion = useCallback(function (tokenNuevo) {
    localStorage.setItem('token', tokenNuevo);
    setToken(tokenNuevo);
    setAvisoSesion('');
  }, []);

  //Cerrar sesion, si se le pasa un mensaje como "La sesion venció" el login lo muestra. Si la cierra el usuario, el mensaje queda vacio
  const cerrarSesion = useCallback(function (mensaje = '') {
    localStorage.removeItem('token');
    setToken(null);
    setAvisoSesion(mensaje);
  }, []);

  const valor = {
    token: token,
    rol: rol,
    idUsuario: idUsuario,
    guardarSesion: guardarSesion,
    cerrarSesion: cerrarSesion,
    avisoSesion: avisoSesion,
  };

  return (
    <SesionContexto value={valor}>
      {props.children}
    </SesionContexto>
  );
}