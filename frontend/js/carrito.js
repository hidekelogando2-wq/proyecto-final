document.addEventListener("DOMContentLoaded", () => {
  mostrarCarrito();

  document.getElementById("checkoutBtn")
    ?.addEventListener("click", realizarPedido);
});

function obtenerCarrito() {
  return JSON.parse(localStorage.getItem("carrito") || "[]");
}

function mostrarCarrito() {
  const contenedor = document.getElementById("cartItems");
  const carrito = obtenerCarrito();

  if (!carrito.length) {
    contenedor.innerHTML = `
      <div class="empty-state">
        <h3>Tu carrito está vacío</h3>
        <p>Agrega algunos productos para continuar.</p>
        <a href="index.html" class="btn">Ver productos</a>
      </div>
    `;
    actualizarTotales(0);
    return;
  }

  contenedor.innerHTML = carrito.map(item => `
    <article class="cart-item">
      <img src="${escaparHTML(item.imagen)}" alt="${escaparHTML(item.nombre)}">
      <div class="cart-item-info">
        <h3>${escaparHTML(item.nombre)}</h3>
        <p>${formatoPrecio(item.precio)} por unidad</p>
        <strong>${formatoPrecio(item.precio * item.cantidad)}</strong>
      </div>

      <input type="number" min="1" value="${item.cantidad}"
        data-id="${escaparHTML(item.productoId)}" class="quantity-cart">

      <button class="btn btn-danger remove-cart"
        data-id="${escaparHTML(item.productoId)}">Eliminar</button>
    </article>
  `).join("");

  contenedor.querySelectorAll(".quantity-cart").forEach(input => {
    input.addEventListener("change", () => {
      cambiarCantidad(input.dataset.id, Number(input.value));
    });
  });

  contenedor.querySelectorAll(".remove-cart").forEach(boton => {
    boton.addEventListener("click", () => {
      eliminarProducto(boton.dataset.id);
    });
  });

  const total = carrito.reduce(
    (suma, item) => suma + item.precio * item.cantidad, 0
  );

  actualizarTotales(total);
}

function actualizarTotales(total) {
  document.getElementById("cartSubtotal").textContent = formatoPrecio(total);
  document.getElementById("cartTotal").textContent = formatoPrecio(total);
}

function cambiarCantidad(id, cantidad) {
  if (!Number.isInteger(cantidad) || cantidad < 1) {
    mostrarMensajeCarrito("La cantidad debe ser mayor que cero.", "error");
    mostrarCarrito();
    return;
  }

  const carrito = obtenerCarrito();
  const item = carrito.find(producto => producto.productoId === id);

  if (item) {
    item.cantidad = cantidad;
  }

  localStorage.setItem("carrito", JSON.stringify(carrito));
  mostrarCarrito();
}

function eliminarProducto(id) {
  const carrito = obtenerCarrito().filter(
    item => item.productoId !== id
  );

  localStorage.setItem("carrito", JSON.stringify(carrito));
  mostrarCarrito();
}

async function realizarPedido() {
  const carrito = obtenerCarrito();

  if (!carrito.length) {
    mostrarMensajeCarrito("Tu carrito está vacío.", "error");
    return;
  }

  if (!obtenerToken()) {
    alert("Debes iniciar sesión para realizar un pedido.");
    window.location.href = "login.html";
    return;
  }

  const confirmar = confirm("¿Deseas confirmar tu pedido?");
  if (!confirmar) return;

  try {
    const productos = carrito.map(item => ({
      producto: item.productoId,
      cantidad: item.cantidad
    }));

    await apiFetch("/pedidos", {
      method: "POST",
      body: JSON.stringify({ productos })
    });

    localStorage.removeItem("carrito");
    alert("¡Pedido realizado correctamente!");
    window.location.href = "mis-pedidos.html";

  } catch (error) {
    mostrarMensajeCarrito(error.message, "error");
  }
}

function mostrarMensajeCarrito(texto, tipo) {
  const mensaje = document.getElementById("cartMessage");
  mensaje.textContent = texto;
  mensaje.className = `message ${tipo}`;
}