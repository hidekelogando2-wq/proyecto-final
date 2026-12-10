// Ejecutar solamente en la página del catálogo.
if (document.getElementById('catalogo')) {

    montarNav();

    const grilla = document.getElementById('grilla');
    const buscador = document.getElementById('buscador');
    const categoria = document.getElementById('filtro-categoria');

    let productos = [];

    // Dibujar los productos.
    function dibujar(lista) {

        grilla.innerHTML = lista.length
            ? lista.map(p => `
                <article class="product-card">

                    <a
                        href="producto.html?id=${encodeURIComponent(p._id)}"
                        class="product-image"
                    >
                        ${imagenProducto(p.imagen, p.nombre)}
                    </a>

                    <div class="product-info">

                        <span class="eyebrow">
                            ${esc(p.categoria)}
                        </span>

                        <h3>
                            <a href="producto.html?id=${encodeURIComponent(p._id)}">
                                ${esc(p.nombre)}
                            </a>
                        </h3>

                        <p class="price">
                            ${formatoPrecio(p.precio)}
                        </p>

                        <p class="stock">
                            ${p.stock > 0
                                ? `${p.stock} disponibles`
                                : 'Agotado'
                            }
                        </p>
                    <button
                            class="btn btn-primary btn-block"
                            data-add="${p._id}"
                            ${p.stock < 1 ? 'disabled' : ''}
                            >
                            Agregar al carrito
                            </button>
                        </button>

                    </div>

                </article>
            `).join('')
            : '<p class="empty">No se encontraron productos.</p>';
    }

    // Consultar productos al backend.
    async function cargar() {

        grilla.innerHTML = `
            <p class="empty">Cargando catálogo...</p>
        `;

        try {

            const params = new URLSearchParams();

            if (buscador.value.trim()) {
                params.set('buscar', buscador.value.trim());
            }

            if (categoria.value) {
                params.set('categoria', categoria.value);
            }

            productos = await api('/productos?' + params.toString());

            dibujar(productos);

            // Obtener categorías disponibles.
            const cats = [
                ...new Set(productos.map(p => p.categoria))
            ].sort();

            const seleccion = categoria.value;

            categoria.innerHTML = `
                <option value="">Todas las categorías</option>
                ${cats.map(c => `
                    <option value="${esc(c)}">${esc(c)}</option>
                `).join('')}
            `;

            categoria.value = seleccion;

        } catch (e) {

            grilla.innerHTML = `
                <p class="empty">${esc(e.message)}</p>
            `;
        }
    }

grilla.addEventListener('click', e => {

    const b = e.target.closest('[data-add]');

    if (!b) return;

    // Verificar si inició sesión.
    if (!Auth.estaLogueado()) {

        mostrarMensaje(
            'Debes iniciar sesión para agregar productos.',
            'error'
        );

        setTimeout(() => {
            location.href = 'login.html';
        }, 1000);

        return;
    }

    // Verificar que sea cliente.
    if (Auth.usuario()?.rol !== 'cliente') {

        mostrarMensaje(
            'Solo los clientes pueden agregar productos.',
            'error'
        );

        return;
    }

    const p = productos.find(
        x => x._id === b.dataset.add
    );

    if (p) {
        Carrito.agregar(p);
    }
});

    // Buscar mientras se escribe.
    let espera;

    buscador.addEventListener('input', () => {

        clearTimeout(espera);

        espera = setTimeout(cargar, 250);
    });

    // Filtrar por categoría.
    categoria.addEventListener('change', cargar);

    cargar();
}