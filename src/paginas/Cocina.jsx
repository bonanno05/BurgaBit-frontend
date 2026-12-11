import { useState } from 'react';
import { usePeticionConSesion } from '../contexto/usePeticionConSesion';
import { useCargarDatos } from '../contexto/useCargarDatos';
import { actualizarPorId } from '../utilidades/busqueda';
import TarjetaPedido from '../componentes/TarjetaPedido';
import Cargando from '../componentes/Cargando';
import ErrorConReintento from '../componentes/ErrorConReintento';
import AvisoDemora from '../componentes/AvisoDemora';

// A qué estado pasa cada pedido con el botón de avanzar.
// Son las mismas transiciones que TRANSICIONES en cocineroControlador.js del backend (sin Cancelado).
const SIGUIENTE_ESTADO = {
  'Pendiente': 'En preparación',
  'En preparación': 'Lista para retirar',
  'Lista para retirar': 'Entregada',
};

function Cocina() {
  // Los pedidos activos (Pendiente, En preparación y Lista para retirar), del más viejo al más nuevo.
  const carga = useCargarDatos('/cocinero');
  const pedidos = carga.datos;
  const [error, setError] = useState('');
  const [idCambiando, setIdCambiando] = useState('');
  const [actualizando, setActualizando] = useState(false);

  const peticionConSesion = usePeticionConSesion();

  // Botón "Actualizar": vuelve a pedir la lista para ver los pedidos nuevos.
  async function actualizar() {
    setError('');
    setActualizando(true);
    await carga.recargar();
    setActualizando(false);
  }

  // Manda el cambio al backend y actualiza la lista sin volver a pedirla entera.
  async function cambiarEstado(id, cuerpo) {
    setError('');
    setIdCambiando(id);

    try {
      const actualizado = await peticionConSesion('/cocinero/' + id, 'PATCH', cuerpo);
      const nuevoEstado = actualizado.estado;

      // Se le pasa una función a setDatos: React le da la lista más nueva. Así, si se tocaron
      // dos pedidos seguidos, el segundo cambio no pisa al primero.
      carga.setDatos(function (anteriores) {
        let nuevaLista;
        if (nuevoEstado === 'Entregada' || nuevoEstado === 'Cancelado') {
          // Ya no está activo: sale de la lista de la cocina.
          nuevaLista = anteriores.filter(function (pedido) { return pedido._id !== id; });
        } else {
          nuevaLista = actualizarPorId(anteriores, id, { estado: nuevoEstado });
        }
        return nuevaLista;
      });
    } catch (fallo) {
      setError(fallo.message);
    } finally {
      setIdCambiando('');
    }
  }

  function avanzar(pedido) {
    cambiarEstado(pedido._id, { estado: SIGUIENTE_ESTADO[pedido.estado] });
  }

  function cancelar(pedido) {
    const motivo = window.prompt('¿Por qué se cancela el pedido?');

    // null: el cocinero tocó "Cancelar" en la ventanita.
    if (motivo !== null) {
      if (motivo.trim() === '') {
        setError('Para cancelar un pedido tenés que escribir el motivo.');
      } else {
        cambiarEstado(pedido._id, { estado: 'Cancelado', motivoCancelacion: motivo.trim() });
      }
    }
  }

  let pantalla;
  if (carga.cargando) {
    pantalla = <Cargando texto="Cargando los pedidos…" />;
  } else if (carga.error !== '') {
    pantalla = <ErrorConReintento mensaje={carga.error} />;
  } else {
    pantalla = (
      <div className="cocina">
        <h2>Pedidos de cocina</h2>

        <button type="button" onClick={actualizar} disabled={actualizando}>
          {actualizando ? 'Actualizando…' : 'Actualizar'}
        </button>
        {actualizando && <AvisoDemora />}

        {error !== '' && <p className="error">{error}</p>}

        {pedidos.length === 0 && <p>No hay pedidos para preparar.</p>}

        {pedidos.map(function (pedido) {
          const ocupado = idCambiando === pedido._id;
          const sePuedeCancelar = pedido.estado === 'Pendiente' || pedido.estado === 'En preparación';

          return (
            <TarjetaPedido key={pedido._id} pedido={pedido}>
              {pedido.cliente !== null && (
                <p>
                  Cliente: {pedido.cliente.nombre} {pedido.cliente.apellido}
                </p>
              )}

              <button type="button" onClick={function () { avanzar(pedido); }} disabled={ocupado}>
                Pasar a: {SIGUIENTE_ESTADO[pedido.estado]}
              </button>

              {sePuedeCancelar && (
                <button type="button" className="boton-peligro" onClick={function () { cancelar(pedido); }} disabled={ocupado}>
                  Cancelar pedido
                </button>
              )}
              {ocupado && <AvisoDemora />}
            </TarjetaPedido>
          );
        })}
      </div>
    );
  }

  return pantalla;
}

export default Cocina;
