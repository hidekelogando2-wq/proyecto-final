document.addEventListener("DOMContentLoaded", cargarDetalleProducto);

async function cargarDetalleProducto() {
  const contenedor = document.getElementById("detalleProducto");
  const id = new URLSearchParams(window.location.search).get("id");

  if (!id) {
    contenedor.innerHTML =
      '<p class="empty-state">No se indicó un producto.</p>';
    return;
  }

  try {
    const respuesta = await apiFetch(`/productos/${encodeURIComponent(id)}`);
    const producto = respuesta.producto || respuesta;

    contenedor.innerHTML = `
      <img src="${escaparHTML(imagenProducto(producto))}"
        alt="${escaparHTML(producto.nombre)}"
        onerror="this.src='https://placehold.co/600x400?text=Producto'">

      <div>
        <span class="eyebrow">${escaparHTML(producto.categoria || "TECNOLOGÍA")}</span>
        <h1>${escaparHTML(producto.nombre)}</h1>
        <p>${escaparHTML(producto.descripcion || "Sin descripción disponible.")}</p>
        <span class="price">${formatoPrecio(producto.precio)}</span>
        <p>Disponibles: ${Number(producto.stock || 0)}</p>

        <label for="cantidad">Cantidad</label>
        <input class="quantity-input" id="cantidad" type="number"
          min="1" max="${Math.max(1, Number(producto.stock || 1))}" value="1">

        <button class="btn" id="addCartBtn">Agregar al carrito</button>
      </div>
    `;

    document.getElementById("addCartBtn").addEventListener("click", () => {
      agregarAlCarrito(producto);
    });

  } catch (error) {
    contenedor.innerHTML =
      `<p class="empty-state">${escaparHTML(error.message)}</p>`;
  }
}

function agregarAlCarrito(producto) {
  const cantidad = Number(document.getElementById("cantidad").value);

  if (!Number.isInteger(cantidad) || cantidad < 1) {
    mostrarMensajeProducto("Selecciona una cantidad válida.", "error");
    return;
  }

  if (cantidad > Number(producto.stock || 0)) {
    mostrarMensajeProducto("No hay suficiente stock disponible.", "error");
    return;
  }

  const carrito = JSON.parse(localStorage.getItem("carrito") || "[]");
  const existente = carrito.find(item => item.productoId === producto._id);

  if (existente) {
    if (existente.cantidad + cantidad > Number(producto.stock || 0)) {
      mostrarMensajeProducto("No hay suficiente stock disponible.", "error");
      return;
    }

    existente.cantidad += cantidad;
  } else {
    carrito.push({
      productoId: producto._id,
      nombre: producto.nombre,
      precio: producto.precio,
      imagen: imagenProducto(producto),
      cantidad
    });
  }

  localStorage.setItem("carrito", JSON.stringify(carrito));
  mostrarMensajeProducto("Producto agregado al carrito.", "success");
}

function mostrarMensajeProducto(texto, tipo) {
  const mensaje = document.getElementById("productoMessage");
  mensaje.textContent = texto;
  mensaje.className = `message ${tipo}`;
}