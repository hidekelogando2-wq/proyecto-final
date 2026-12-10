if (document.getElementById('admin-app')) {

    montarNav();

    if (Auth.proteger('admin')) {

        const form = document.getElementById('form-producto');

        const tabla = document.getElementById('tabla-productos');

        const pedidosBox = document.getElementById('admin-pedidos');

        let productos = [];

        let editId = null;

        // Obtener un elemento por su ID.
        const campo = id => document.getElementById(id);

        // Limpiar formulario.
        function limpiarForm() {

            form.reset();

            editId = null;

            campo('form-titulo').textContent = 'Crear producto';

            campo('cancelar-edicion').classList.add('oculto');
        }

        // Cargar productos.
        async function cargarProductos() {

            try {

                productos = await api('/productos');

                tabla.innerHTML = productos.length
                    ? productos.map(p => `
                        <tr>

                            <td>
                                ${imagenProducto(p.imagen, p.nombre)}
                            </td>

                            <td>${esc(p.nombre)}</td>

                            <td>${esc(p.categoria)}</td>

                            <td>${formatoPrecio(p.precio)}</td>

                            <td>${p.stock}</td>

                            <td>

                                <button
                                    class="btn btn-outline"
                                    data-edit="${p._id}"
                                >
                                    Editar
                                </button>

                                <button
                                    class="btn btn-danger"
                                    data-delete="${p._id}"
                                >
                                    Eliminar
                                </button>

                            </td>

                        </tr>
                    `).join('')
                    : '<tr><td colspan="6">No hay productos.</td></tr>';

            } catch (e) {

                tabla.innerHTML = `
                    <tr>
                        <td colspan="6">${esc(e.message)}</td>
                    </tr>
                `;
            }
        }

        // Crear o actualizar producto.
        form.addEventListener('submit', async e => {

            e.preventDefault();

            const datos = {

                nombre: campo('nombre').value.trim(),

                descripcion: campo('descripcion').value.trim(),

                precio: Number(campo('precio').value),

                categoria: campo('categoria').value.trim(),

                stock: Number(campo('stock').value),

                imagen: campo('imagen').value.trim()
            };

            // Validaciones.
            if (
                !datos.nombre ||
                !datos.descripcion ||
                datos.precio <= 0 ||
                !datos.categoria ||
                !Number.isInteger(datos.stock) ||
                datos.stock < 0 ||
                !/^https?:\/\//i.test(datos.imagen)
            ) {

                return mostrarMensaje(
                    'Completa los campos y usa una URL pública de imagen.',
                    'error'
                );
            }

            const btn = form.querySelector(
                'button[type="submit"]'
            );

            btn.disabled = true;

            try {

                await api(
                    editId
                        ? '/productos/' + editId
                        : '/productos',
                    {
                        method: editId ? 'PUT' : 'POST',
                        auth: true,
                        body: datos
                    }
                );

                mostrarMensaje(
                    editId
                        ? 'Producto actualizado'
                        : 'Producto creado'
                );

                limpiarForm();

                cargarProductos();

            } catch (err) {

                mostrarMensaje(err.message, 'error');

            } finally {

                btn.disabled = false;
            }
        });

        // Cancelar edición.
        campo('cancelar-edicion').addEventListener(
            'click',
            limpiarForm
        );

        // Editar o eliminar productos.
        tabla.addEventListener('click', async e => {

            const edit = e.target.closest('[data-edit]');

            const del = e.target.closest('[data-delete]');

            if (edit) {

                const p = productos.find(
                    x => x._id === edit.dataset.edit
                );

                if (!p) return;

                editId = p._id;

                campo('form-titulo').textContent = 'Editar producto';

                for (const k of [
                    'nombre',
                    'descripcion',
                    'precio',
                    'categoria',
                    'stock',
                    'imagen'
                ]) {

                    campo(k).value = p[k];
                }

                campo('cancelar-edicion').classList.remove('oculto');

                window.scrollTo({
                    top: 0,
                    behavior: 'smooth'
                });
            }

            if (
                del &&
                confirm('¿Seguro que deseas eliminar este producto?')
            ) {

                try {

                    await api(
                        '/productos/' + del.dataset.delete,
                        {
                            method: 'DELETE',
                            auth: true
                        }
                    );

                    mostrarMensaje('Producto eliminado');

                    cargarProductos();

                } catch (err) {

                    mostrarMensaje(err.message, 'error');
                }
            }
        });

        // Cargar todos los pedidos.
        async function cargarPedidos() {

            try {

                const pedidos = await api(
                    '/pedidos',
                    { auth: true }
                );

                pedidosBox.innerHTML = pedidos.length
                    ? `
                        <div class="table-wrap">

                            <table>

                                <thead>
                                    <tr>
                                        <th>Fecha</th>
                                        <th>Cliente</th>
                                        <th>Productos</th>
                                        <th>Total</th>
                                        <th>Estado</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    ${pedidos.map(p => `
                                        <tr>

                                            <td>${formatoFecha(p.fecha)}</td>

                                            <td>
                                                ${esc(
                                                    p.usuario?.nombre ||
                                                    p.usuario?.email ||
                                                    'Cliente'
                                                )}
                                            </td>

                                            <td>
                                                ${p.items.map(i => `
                                                    ${esc(i.nombre)} x${i.cantidad}
                                                `).join('<br>')}
                                            </td>

                                            <td>${formatoPrecio(p.total)}</td>

                                            <td>

                                                <select
                                                    data-status="${p._id}"
                                                    data-current="${esc(p.estado)}"
                                                >

                                                    ${[
                                                        'pendiente',
                                                        'enviado',
                                                        'entregado'
                                                    ].map(s => `
                                                        <option
                                                            value="${s}"
                                                            ${s === p.estado ? 'selected' : ''}
                                                        >
                                                            ${s}
                                                        </option>
                                                    `).join('')}

                                                </select>

                                            </td>

                                        </tr>
                                    `).join('')}

                                </tbody>

                            </table>

                        </div>
                    `
                    : '<p class="empty">Todavía no hay pedidos.</p>';

            } catch (e) {

                pedidosBox.innerHTML = `
                    <p class="empty">${esc(e.message)}</p>
                `;
            }
        }

        // Actualizar estado de pedidos.
        pedidosBox.addEventListener('change', async e => {

            const s = e.target.closest('[data-status]');

            if (!s) return;

            s.disabled = true;

            try {

                await api(
                    `/pedidos/${s.dataset.status}/estado`,
                    {
                        method: 'PUT',
                        auth: true,
                        body: {
                            estado: s.value
                        }
                    }
                );

                s.dataset.current = s.value;

                mostrarMensaje('Estado actualizado');

            } catch (err) {

                s.value = s.dataset.current;

                mostrarMensaje(err.message, 'error');

            } finally {

                s.disabled = false;
            }
        });

        // Cambiar entre las pestañas del panel.
        document.querySelectorAll('[data-tab]').forEach(b => {

            b.addEventListener('click', () => {

                document.querySelectorAll('[data-tab]').forEach(x => {

                    x.classList.remove('active');
                });

                b.classList.add('active');

                document.getElementById('panel-productos')
                    .classList.toggle(
                        'oculto',
                        b.dataset.tab !== 'productos'
                    );

                document.getElementById('panel-pedidos')
                    .classList.toggle(
                        'oculto',
                        b.dataset.tab !== 'pedidos'
                    );

                if (b.dataset.tab === 'pedidos') {
                    cargarPedidos();
                }
            });
        });

        // Cargar productos al entrar al panel.
        cargarProductos();
    }
}