document.addEventListener("DOMContentLoaded", () => {
  const usuario = obtenerUsuario();

  if (!obtenerToken() || usuario?.rol !== "admin") {
    alert("No tienes permisos para acceder a esta página.");
    window.location.href = "index.html";
    return;
  }

  document.getElementById("productForm")
    .addEventListener("submit", guardarProducto);

  document.getElementById("cancelEditBtn")
    .addEventListener("click", limpiarFormulario);

  cargarProductosAdmin();
  cargarPedidosAdmin();
});

async function cargarProductosAdmin() {
  const contenedor = document.getElementById("adminProducts");

  try {
    const respuesta = await apiFetch("/productos");
    const productos = Array.isArray(respuesta)
      ? respuesta
      : respuesta.productos || [];

    if (!productos.length) {
      contenedor.innerHTML = '<p class="empty-state">No hay productos registrados.</p>';
      return;
    }

    contenedor.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>Producto</th>
            <th>Precio</th>
            <th>Stock</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          ${productos.map(producto => `
            <tr>
              <td>${escaparHTML(producto.nombre)}</td>
              <td>${formatoPrecio(producto.precio)}</td>
              <td>${Number(producto.stock || 0)}</td>
              <td>
                <button class="btn editar-producto"
                  data-id="${escaparHTML(producto._id)}">Editar</button>
                <button class="btn btn-danger eliminar-producto"
                  data-id="${escaparHTML(producto._id)}">Eliminar</button>
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    `;

    contenedor.querySelectorAll(".editar-producto").forEach(boton => {
      boton.addEventListener("click", () => {
        const producto = productos.find(p => p._id === boton.dataset.id);
        editarProducto(producto);
      });
    });

    contenedor.querySelectorAll(".eliminar-producto").forEach(boton => {
      boton.addEventListener("click", () => {
        eliminarProducto(boton.dataset.id);
      });
    });

  } catch (error) {
    contenedor.innerHTML =
      `<p class="message error">${escaparHTML(error.message)}</p>`;
  }
}

async function guardarProducto(evento) {
  evento.preventDefault();

  const id = document.getElementById("productId").value;

  const producto = {
    nombre: document.getElementById("nombre").value.trim(),
    categoria: document.getElementById("categoria").value.trim(),
    precio: Number(document.getElementById("precio").value),
    stock: Number(document.getElementById("stock").value),
    imagen: document.getElementById("imagen").value.trim(),
    descripcion: document.getElementById("descripcion").value.trim()
  };

  if (producto.precio < 0 || producto.stock < 0) {
    mostrarMensajeAdmin("El precio y el stock no pueden ser negativos.", "error");
    return;
  }

  try {
    await apiFetch(id ? `/productos/${id}` : "/productos", {
      method: id ? "PUT" : "POST",
      body: JSON.stringify(producto)
    });

    mostrarMensajeAdmin(
      id ? "Producto actualizado correctamente." : "Producto creado correctamente.",
      "success"
    );

    limpiarFormulario();
    cargarProductosAdmin();

  } catch (error) {
    mostrarMensajeAdmin(error.message, "error");
  }
}

function editarProducto(producto) {
  if (!producto) return;

  document.getElementById("productId").value = producto._id;
  document.getElementById("nombre").value = producto.nombre || "";
  document.getElementById("categoria").value = producto.categoria || "";
  document.getElementById("precio").value = producto.precio || 0;
  document.getElementById("stock").value = producto.stock || 0;
  document.getElementById("imagen").value =
    producto.imagen || producto.imagenUrl || "";
  document.getElementById("descripcion").value = producto.descripcion || "";

  document.getElementById("formTitle").textContent = "Editar producto";

  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function eliminarProducto(id) {
  if (!confirm("¿Estás seguro de eliminar este producto?")) return;

  try {
    await apiFetch(`/productos/${id}`, { method: "DELETE" });
    mostrarMensajeAdmin("Producto eliminado correctamente.", "success");
    cargarProductosAdmin();
  } catch (error) {
    mostrarMensajeAdmin(error.message, "error");
  }
}

function limpiarFormulario() {
  document.getElementById("productForm").reset();
  document.getElementById("productId").value = "";
  document.getElementById("formTitle").textContent = "Agregar producto";
}

function mostrarMensajeAdmin(texto, tipo = "") {
  const mensaje = document.getElementById("adminMessage");
  mensaje.textContent = texto;
  mensaje.className = `message ${tipo}`;
}

async function cargarPedidosAdmin() {
  const contenedor = document.getElementById("adminOrders");

  try {
    const respuesta = await apiFetch("/pedidos");
    const pedidos = Array.isArray(respuesta)
      ? respuesta
      : respuesta.pedidos || [];

    if (!pedidos.length) {
      contenedor.innerHTML = '<p class="empty-state">No hay pedidos registrados.</p>';
      return;
    }

    contenedor.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>Pedido</th>
            <th>Cliente</th>
            <th>Total</th>
            <th>Estado</th>
            <th>Actualizar</th>
          </tr>
        </thead>
        <tbody>
          ${pedidos.map(pedido => `
            <tr>
              <td>${escaparHTML(pedido._id)}</td>
              <td>${escaparHTML(pedido.usuario?.nombre || pedido.usuario?.email || "Cliente")}</td>
              <td>${formatoPrecio(pedido.total)}</td>
              <td>${escaparHTML(pedido.estado || "pendiente")}</td>
              <td>
                <select class="estado-pedido" data-id="${escaparHTML(pedido._id)}">
                  <option value="pendiente" ${pedido.estado === "pendiente" ? "selected" : ""}>Pendiente</option>
                  <option value="enviado" ${pedido.estado === "enviado" ? "selected" : ""}>Enviado</option>
                  <option value="entregado" ${pedido.estado === "entregado" ? "selected" : ""}>Entregado</option>
                </select>
                <button class="btn actualizar-estado"
                  data-id="${escaparHTML(pedido._id)}">Guardar</button>
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    `;

    contenedor.querySelectorAll(".actualizar-estado").forEach(boton => {
      boton.addEventListener("click", () => {
        const select = contenedor.querySelector(
          `.estado-pedido[data-id="${boton.dataset.id}"]`
        );
        actualizarEstadoPedido(boton.dataset.id, select.value);
      });
    });

  } catch (error) {
    contenedor.innerHTML =
      `<p class="message error">${escaparHTML(error.message)}</p>`;
  }
}

async function actualizarEstadoPedido(id, estado) {
  try {
    await apiFetch(`/pedidos/${id}/estado`, {
      method: "PUT",
      body: JSON.stringify({ estado })
    });

    mostrarMensajeAdmin("Estado del pedido actualizado.", "success");
    cargarPedidosAdmin();

  } catch (error) {
    mostrarMensajeAdmin(error.message, "error");
  }
}