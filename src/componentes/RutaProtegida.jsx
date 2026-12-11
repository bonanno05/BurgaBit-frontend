import { useContext } from 'react';
import { Navigate } from 'react-router';
import { SesionContexto } from '../contexto/SesionContexto';
import PaginaError from '../paginas/PaginaError';

function RutaProtegida(props) {
  const sesion = useContext(SesionContexto);
  let resultado;
  if (sesion.token === null) {
    resultado = <Navigate to="/login" replace />;
  } else if (props.rolesPermitidos.includes(sesion.rol) === false) {
    resultado = <PaginaError codigo={403} />;
  } else {
    resultado = props.children;
  }

  return resultado;
}

export default RutaProtegida;