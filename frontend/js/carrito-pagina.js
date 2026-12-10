if (document.getElementById('carrito-contenido')) {

    montarNav();

    if (Auth.proteger('cliente')) {

        const cont = document.getElementById('carrito-contenido');

        // Dibujar los productos del carrito.
        function dibujar() {

            const items = Carrito.obtener();

            if (!items.length) {

                cont.innerHTML = `
                    <div class="empty-panel">

                        <h2>Tu carrito está vacío</h2>

                        <a class="btn btn-primary" href="index.html">
                            Explorar catálogo
                        </a>

                    </div>
                `;

                return;
            }

            cont.innerHTML = `
                <div class="cart-layout">

                    <div class="cart-list">

                        ${items.map(i => `
                            <article class="cart-item">

                                ${imagenProducto(i.imagen, i.nombre)}

                                <div class="cart-item-info">

                                    <h3>${esc(i.nombre)}</h3>

                                    <p>
                                        ${formatoPrecio(i.precio)} c/u
                                    </p>

                                    <label>
                                        Cantidad

                                        <input
                                            class="qty"
                                            type="number"
                                            min="1"
                                            max="${i.stock}"
                                            value="${i.cantidad}"
                                            data-qty="${i.producto}"
                                        >
                                    </label>

                                </div>

                                <button
                                    class="btn btn-danger"
                                    data-remove="${i.producto}"
                                >
                                    Quitar
                                </button>

                            </article>
                        `).join('')}

                    </div>

                    <aside class="summary">

                        <h2>Resumen</h2>

                        <p>
                            <span>Subtotal</span>
                            <strong>${formatoPrecio(Carrito.total())}</strong>
                        </p>

                        <p class="summary-total">
                            <span>Total</span>
                            <strong>${formatoPrecio(Carrito.total())}</strong>
                        </p>

                        <button
                            id="realizar-pedido"
                            class="btn btn-primary btn-block"
                        >
                            Realizar pedido
                        </button>

                    </aside>

                </div>
            `;
        }

        // Modificar cantidad de productos.
        cont.addEventListener('change', e => {

            const input = e.target.closest('[data-qty]');

            if (!input) return;

            Carrito.cantidad(
                input.dataset.qty,
                Number(input.value)
            );

            dibujar();
        });

        // Eliminar productos y realizar pedidos.
        cont.addEventListener('click', async e => {

            const quitar = e.target.closest('[data-remove]');

            if (quitar) {

                Carrito.quitar(quitar.dataset.remove);

                dibujar();

                return;
            }

            if (e.target.id === 'realizar-pedido') {

                const boton = e.target;

                boton.disabled = true;

                try {

                    // Enviar pedido al backend.
                    await api('/pedidos', {
                        method: 'POST',
                        auth: true,
                        body: {
                            items: Carrito.obtener().map(i => ({
                                producto: i.producto,
                                cantidad: i.cantidad
                            }))
                        }
                    });

                    // Vaciar carrito.
                    Carrito.guardar([]);

                    // Mostrar confirmación antes de redirigir.
                    mostrarMensaje(
                        '¡Pedido realizado con éxito! Redirigiendo a tus pedidos...'
                    );

                    // Dar tiempo para leer la notificación.
                    setTimeout(() => {

                        location.href = 'mis-pedidos.html';

                    }, 1500);

                } catch (error) {

                    mostrarMensaje(error.message, 'error');

                    boton.disabled = false;
                }
            }
        });

        dibujar();
    }
}