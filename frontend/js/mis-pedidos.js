if (document.getElementById('mis-pedidos')) {

    montarNav();

    if (Auth.proteger('cliente')) {

        const cont = document.getElementById('mis-pedidos');

        // Consultar pedidos.
        async function cargar() {

            try {

                const pedidos = await api(
                    '/pedidos/mis-pedidos',
                    { auth: true }
                );

                cont.innerHTML = pedidos.length
                    ? pedidos.map(p => `
                        <article class="order-card">

                            <div class="order-head">

                                <strong>
                                    Pedido #${esc(p._id.slice(-7).toUpperCase())}
                                </strong>

                                <span class="status status-${esc(p.estado)}">
                                    ${esc(p.estado)}
                                </span>

                            </div>

                            <p>${formatoFecha(p.fecha)}</p>

                            <ul>

                                ${p.items.map(i => `
                                    <li>
                                        ${esc(i.nombre)} x ${i.cantidad}
                                        —
                                        ${formatoPrecio(i.precio * i.cantidad)}
                                    </li>
                                `).join('')}

                            </ul>

                            <div class="order-total">
                                Total: ${formatoPrecio(p.total)}
                            </div>

                        </article>
                    `).join('')
                    : '<p class="empty">Todavía no tienes pedidos.</p>';

            } catch (e) {

                cont.innerHTML = `
                    <p class="empty">${esc(e.message)}</p>
                `;
            }
        }

        cargar();
    }
}