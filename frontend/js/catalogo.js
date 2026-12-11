let productosCatalogo = [];
let categoriaSeleccionada = "Todas";

document.addEventListener("DOMContentLoaded", () => {
  cargarCatalogo();

  const busqueda = document.getElementById("busqueda");

  if (busqueda) {
    busqueda.addEventListener("input", mostrarProductos);
  }
});

async function cargarCatalogo() {
  const contenedor = document.getElementById("productosContainer");

  try {
    const respuesta = await apiFetch("/productos");
    productosCatalogo = Array.isArray(respuesta)
      ? respuesta
      : respuesta.productos || [];

    mostrarCategorias();
    mostrarProductos();
  } catch (error) {
    contenedor.innerHTML =
      `<p class="empty-state">No se pudieron cargar los productos: ${escaparHTML(error.message)}</p>`;
  }
}

function mostrarCategorias() {
  const contenedor = document.getElementById("categorias");
  if (!contenedor) return;

  const categorias = [
    "Todas",
    ...new Set(productosCatalogo.map(p => p.categoria || "Otros"))
  ];

  contenedor.innerHTML = categorias.map(categoria => `
    <button class="category-btn ${categoria === categoriaSeleccionada ? "active" : ""}"
      data-categoria="${escaparHTML(categoria)}">
      ${escaparHTML(categoria)}
    </button>
  `).join("");

  contenedor.querySelectorAll("button").forEach(boton => {
    boton.addEventListener("click", () => {
      categoriaSeleccionada = boton.dataset.categoria;
      mostrarCategorias();
      mostrarProductos();
    });
  });
}

function mostrarProductos() {
  const contenedor = document.getElementById("productosContainer");
  const busqueda = document.getElementById("busqueda");
  const mensaje = document.getElementById("mensajeCatalogo");

  if (!contenedor) return;

  const termino = (busqueda?.value || "").toLowerCase();

  const filtrados = productosCatalogo.filter(producto => {
    const nombre = (producto.nombre || "").toLowerCase();
    const descripcion = (producto.descripcion || "").toLowerCase();
    const categoria = producto.categoria || "Otros";

    const coincideTexto =
      nombre.includes(termino) || descripcion.includes(termino);

    const coincideCategoria =
      categoriaSeleccionada === "Todas" ||
      categoria === categoriaSeleccionada;

    return coincideTexto && coincideCategoria;
  });

  if (!filtrados.length) {
    contenedor.innerHTML =
      '<p class="empty-state">No se encontraron productos.</p>';
    if (mensaje) mensaje.textContent = "";
    return;
  }

  contenedor.innerHTML = filtrados.map(producto => `
    <article class="product-card">
      <img src="${escaparHTML(imagenProducto(producto))}"
        alt="${escaparHTML(producto.nombre)}"
        onerror="this.src='https://placehold.co/600x400?text=Producto'">

      <div class="product-info">
        <h3>${escaparHTML(producto.nombre)}</h3>
        <p>${escaparHTML(producto.categoria || "Tecnología")}</p>
        <span class="price">${formatoPrecio(producto.precio)}</span>
        <div class="product-actions">
          <a class="btn" href="producto.html?id=${encodeURIComponent(producto._id)}">
            Ver producto
          </a>
        </div>
      </div>
    </article>
  `).join("");
}