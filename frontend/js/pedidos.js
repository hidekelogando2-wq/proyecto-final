document.addEventListener("DOMContentLoaded", cargarPedidos);

async function cargarPedidos() {
  const contenedor = document.getElementById("ordersContainer");

  if (!obtenerToken()) {
    contenedor.innerHTML = `
      <div class="empty-state">
        Debes <a href="login.html">iniciar sesión</a> para ver tus pedidos.
      </div>
    `;
    return;
  }

  try {
    const respuesta = await apiFetch("/pedidos/mis-pedidos");
    const pedidos = Array.isArray(respuesta)
      ? respuesta
      : respuesta.pedidos || [];

    if (!pedidos.length) {
      contenedor.innerHTML =
        '<p class="empty-state">Todavía no tienes pedidos.</p>';
      return;
    }

    contenedor.innerHTML = pedidos.map(pedido => {
      const productos = pedido.productos || pedido.items || [];

      return `
        <article class="order-card">
          <h3>Pedido #${escaparHTML(pedido._id)}</h3>
          <p>Fecha: ${pedido.fecha
            ? new Date(pedido.fecha).toLocaleDateString("es-DO")
            : "No disponible"}</p>

          <p>Total: <strong>${formatoPrecio(pedido.total)}</strong></p>

          <span class="status">
            ${escaparHTML(pedido.estado || "pendiente")}
          </span>

          <h4 style="margin-top:15px">Productos</h4>
          ${productos.map(item => `
            <p>
              ${escaparHTML(item.producto?.nombre || item.nombre || "Producto")}
              — Cantidad: ${Number(item.cantidad || 1)}
            </p>
          `).join("")}
        </article>
      `;
    }).join("");

  } catch (error) {
    contenedor.innerHTML =
      `<p class="empty-state">${escaparHTML(error.message)}</p>`;
  }
}