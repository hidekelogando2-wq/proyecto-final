if (document.getElementById('producto-detalle')) {

    montarNav();

    const cont = document.getElementById('producto-detalle');

    // Obtener ID desde la URL.
    const id = new URLSearchParams(location.search).get('id');

    async function cargarProducto() {

        if (!id) {

            cont.innerHTML = `
                <p class="empty">No se indicó un producto.</p>
            `;

            return;
        }

        try {

            const p = await api(
                '/productos/' + encodeURIComponent(id)
            );

            // Mostrar información.
            cont.innerHTML = `
                <div class="detail-card">

                    <div class="detail-image">
                        ${imagenProducto(p.imagen, p.nombre)}
                    </div>

                    <div class="detail-info">

                        <span class="eyebrow">
                            ${esc(p.categoria)}
                        </span>

                        <h1>${esc(p.nombre)}</h1>

                        <p>${esc(p.descripcion)}</p>

                        <p class="price big">
                            ${formatoPrecio(p.precio)}
                        </p>

                        <p class="stock">
                            ${p.stock} unidades disponibles
                        </p>

                        <label for="cantidad">
                            Cantidad
                        </label>

                        <input
                            id="cantidad"
                            type="number"
                            min="1"
                            max="${p.stock}"
                            value="1"
                            ${p.stock < 1 ? 'disabled' : ''}
                        >

                        <button
                            id="agregar"
                            class="btn btn-primary btn-block"
                            ${
                                p.stock < 1 ||
                                Auth.usuario()?.rol !== 'cliente'
                                    ? 'disabled'
                                    : ''
                            }
                        >
                            Agregar al carrito
                        </button>

                    </div>

                </div>
            `;

            // Evento para agregar al carrito.
            document.getElementById('agregar').addEventListener(
                'click',
                () => {

                    const n = Number(
                        document.getElementById('cantidad').value
                    );

                    if (
                        !Number.isInteger(n) ||
                        n < 1 ||
                        n > p.stock
                    ) {

                        return mostrarMensaje(
                            'Cantidad no válida',
                            'error'
                        );
                    }

                    Carrito.agregar(p, n);
                }
            );

        } catch (e) {

            cont.innerHTML = `
                <p class="empty">${esc(e.message)}</p>
            `;
        }
    }

    cargarProducto();
}