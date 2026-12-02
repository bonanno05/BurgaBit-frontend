import { peticionAlBackend } from './api';

export async function iniciarSesion(email, password) {
  const datos = await peticionAlBackend('/auth/login', 'POST', {
    email: email,
    password: password,
  });

  return datos.token;
}

export async function registrarse(nombre, apellido, email, password) {
  const datos = await peticionAlBackend('/auth/registrar', 'POST', {
    nombre: nombre,
    apellido: apellido,
    email: email,
    password: password,
  });

  return datos.msg;
}