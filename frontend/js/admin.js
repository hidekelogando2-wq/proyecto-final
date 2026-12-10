// ======================================================
// PANEL DE ADMINISTRACIÓN
// Pestaña 1: productos (crear, editar, eliminar con foto)
// Pestaña 2: pedidos (ver y cambiar estado)
// ======================================================

// Solo el admin puede estar aquí. Si no lo es, proteger() lo redirige.
const esAdmin = Auth.proteger('admin');

// Elementos de la página
const tabla = document.getElementById('tabla-productos');          // cuerpo de la tabla
const modal = document.getElementById('modal-producto');           // ventana del formulario
const form = document.getElementById('form-producto');             // el formulario
const errorForm = document.getElementById('error-form');           // cuadro rojo de error
const btnGuardar = document.getElementById('btn-guardar');         // botón "Guardar"
const vistaPrevia = document.getElementById('vista-previa');       // mini foto del formulario

let productos = [];        // lista de productos cargados
let editandoId = null;     // id del producto que se edita (null = se está creando uno)


/* ================== PESTAÑAS ================== */

// Al hacer clic en una pestaña, mostramos su panel y escondemos el otro
document.querySelectorAll('.pestana').forEach(boton => {
    boton.addEventListener('click', () => {
        // Quitamos la marca de "activa" a todas las pestañas
        document.querySelectorAll('.pestana').forEach(b => b.classList.remove('activa'));
        boton.classList.add('activa');                   // marcamos la pestaña pulsada

        // Mostramos solo el panel que corresponde
        ['panel-productos', 'panel-pedidos'].forEach(idPanel => {
            const esElElegido = idPanel === boton.dataset.panel;
            document.getElementById(idPanel).classList.toggle('oculto', !esElElegido);
        });
    });
});


/* ================== LISTA DE PRODUCTOS ================== */

// Pide los productos al backend y los dibuja
async function cargarProductos() {
    try {
        productos = await api('/productos');             // pedimos la lista
        pintarTabla();                                   // dibujamos la tabla
        llenarCategorias();                              // sugerencias para el formulario
    } catch (error) {
        tabla.innerHTML = `<tr><td colspan="6" class="vacio">${esc(error.message)}</td></tr>`;
    }
}

// HTML de una fila de la tabla (un producto)
function htmlFilaProducto(p) {
    return `
        <tr>
            <td>${htmlImagen(p.imagen, p.nombre)}</td>
            <td>${esc(p.nombre)}</td>
            <td>${esc(p.categoria)}</td>
            <td>${formatoPrecio(p.precio)}</td>
            <td>${p.stock}</td>
            <td>
                <div class="acciones-fila">
                    <button class="btn btn-secundario btn-chico btn-editar"
                            data-id="${p._id}">Editar</button>
                    <button class="btn btn-peligro btn-chico btn-eliminar"
                            data-id="${p._id}">Eliminar</button>
                </div>
            </td>
        </tr>`;
}

// Dibuja la tabla de productos
function pintarTabla() {
    // Si no hay productos, mostramos un aviso dentro de la tabla
    if (productos.length === 0) {
        tabla.innerHTML = '<tr><td colspan="6" class="vacio">No hay productos todavía.</td></tr>';
        return;
    }
    tabla.innerHTML = productos.map(htmlFilaProducto).join('');
}

// Llena las sugerencias de categoría del formulario
function llenarCategorias() {
    const categorias = [...new Set(productos.map(p => p.categoria))].sort();
    document.getElementById('lista-categorias').innerHTML =
        categorias.map(c => `<option value="${esc(c)}"></option>`).join('');
}


/* ================== FORMULARIO (CREAR / EDITAR) ================== */

// Muestra la foto de vista previa (o la esconde si no hay)
function mostrarPrevia(src) {
    if (src) vistaPrevia.src = src;                      // ponemos la foto
    vistaPrevia.classList.toggle('visible', !!src);      // la mostramos o escondemos
}

// Muestra un error dentro del formulario
function mostrarError(texto) {
    errorForm.textContent = texto;
    errorForm.classList.add('visible');
}

// Abre el formulario. Sin producto = crear. Con producto = editar.
function abrirFormulario(producto = null) {
    form.reset();                                        // limpia los campos
    errorForm.classList.remove('visible');               // quita errores anteriores
    editandoId = producto ? producto._id : null;         // recordamos qué se edita
    document.getElementById('modal-titulo').textContent =
        producto ? 'Editar producto' : 'Nuevo producto';

    if (producto) {
        // Rellenamos los campos con los datos actuales
        document.getElementById('nombre').value = producto.nombre;
        document.getElementById('descripcion').value = producto.descripcion;
        document.getElementById('precio').value = producto.precio;
        document.getElementById('stock').value = producto.stock;
        document.getElementById('categoria').value = producto.categoria;

        // Si la foto actual es una URL externa, la ponemos en su campo
        if (/^https?:\/\//i.test(producto.imagen)) {
            document.getElementById('url-imagen').value = producto.imagen;
        }
        mostrarPrevia(urlImagen(producto.imagen));       // mostramos la foto actual
    } else {
        mostrarPrevia(null);                             // al crear no hay foto todavía
    }
    modal.showModal();                                   // abre la ventana
}

// Botón "+ Nuevo producto"
document.getElementById('btn-nuevo').addEventListener('click', () => abrirFormulario());

// Botón "Cancelar"
document.getElementById('btn-cancelar').addEventListener('click', () => modal.close());

// Vista previa al elegir un archivo
document.getElementById('archivo').addEventListener('change', (e) => {
    const archivo = e.target.files[0];
    if (archivo) mostrarPrevia(URL.createObjectURL(archivo));
});

// Vista previa al escribir una URL
document.getElementById('url-imagen').addEventListener('change', (e) => {
    if (e.target.value.trim()) mostrarPrevia(e.target.value.trim());
});


/* ================== EDITAR Y ELIMINAR ================== */

// Un solo oyente para los botones Editar y Eliminar de la tabla
tabla.addEventListener('click', async (e) => {
    const botonEditar = e.target.closest('.btn-editar');
    const botonEliminar = e.target.closest('.btn-eliminar');

    // Clic en "Editar": abrimos el formulario con ese producto
    if (botonEditar) {
        abrirFormulario(productos.find(p => p._id === botonEditar.dataset.id));
    }

    // Clic en "Eliminar"
    if (botonEliminar) {
        const p = productos.find(x => x._id === botonEliminar.dataset.id);

        // Pedimos confirmación antes de borrar
        if (!confirm(`¿Eliminar "${p.nombre}"? Esta acción no se puede deshacer.`)) return;

        try {
            await api('/productos/' + p._id, { method: 'DELETE', auth: true });
            mostrarMensaje('Producto eliminado');
            cargarProductos();                           // recargamos la lista
        } catch (error) {
            mostrarMensaje(error.message, 'error');
        }
    }
});


/* ================== GUARDAR (CREAR O ACTUALIZAR) ================== */

// Revisa los datos. Devuelve un texto de error, o null si todo está bien.
function validarProducto(datos, hayFoto) {
    if (!datos.nombre || !datos.descripcion || !datos.categoria) {
        return 'Completa nombre, descripción y categoría';
    }
    if (!(datos.precio > 0)) {
        return 'El precio debe ser mayor que 0';
    }
    if (!Number.isInteger(datos.stock) || datos.stock < 0) {
        return 'El stock debe ser un número entero, 0 o mayor';
    }
    // Al crear, la foto es obligatoria. Al editar se conserva la anterior.
    if (!editandoId && !hayFoto) {
        return 'Agrega una foto (archivo o URL)';
    }
    return null;
}

// Cuando se envía el formulario
form.addEventListener('submit', async (e) => {
    e.preventDefault();                                  // evita recargar la página
    errorForm.classList.remove('visible');               // limpiamos errores

    // Leemos los campos
    const datos = {
        nombre: document.getElementById('nombre').value.trim(),
        descripcion: document.getElementById('descripcion').value.trim(),
        precio: parseFloat(document.getElementById('precio').value),
        stock: parseInt(document.getElementById('stock').value, 10),
        categoria: document.getElementById('categoria').value.trim()
    };
    const archivo = document.getElementById('archivo').files[0];     // foto subida
    const url = document.getElementById('url-imagen').value.trim();  // foto por URL

    // Validamos
    const problema = validarProducto(datos, !!archivo || !!url);
    if (problema) return mostrarError(problema);

    // Armamos lo que se envía:
    // con archivo usamos FormData (para multer), sin archivo usamos JSON normal
    let cuerpo;
    if (archivo) {
        cuerpo = new FormData();
        Object.entries(datos).forEach(([clave, valor]) => cuerpo.append(clave, valor));
        cuerpo.append('imagen', archivo);
    } else {
        cuerpo = { ...datos };
        if (url) cuerpo.imagen = url;                    // sin URL, al editar se conserva la foto
    }

    btnGuardar.disabled = true;                          // evita doble clic
    try {
        if (editandoId) {
            // Editar: PUT /productos/:id
            await api('/productos/' + editandoId, { method: 'PUT', body: cuerpo, auth: true });
            mostrarMensaje('Producto actualizado');
        } else {
            // Crear: POST /productos
            await api('/productos', { method: 'POST', body: cuerpo, auth: true });
            mostrarMensaje('Producto creado');
        }
        modal.close();                                   // cerramos la ventana
        cargarProductos();                               // recargamos la lista
    } catch (error) {
        mostrarError(error.message);
    } finally {
        btnGuardar.disabled = false;                     // reactivamos el botón
    }
});


/* ================== PEDIDOS ================== */

const contenidoPedidos = document.getElementById('contenido-pedidos');   // donde va la tabla
const ESTADOS = ['pendiente', 'enviado', 'entregado'];                   // estados posibles

// Devuelve el nombre del cliente.
// El backend puede enviar el usuario completo (populate) o solo su id.
function nombreCliente(usuario) {
    if (!usuario) return 'Usuario eliminado';
    if (typeof usuario === 'object') return usuario.nombre || usuario.email || 'Cliente';
    return 'Cliente (' + usuario.slice(-6) + ')';
}

// HTML de una fila de pedido
function htmlFilaPedido(p) {
    // Una opción por cada estado, marcando el actual
    const opciones = ESTADOS.map(est =>
        `<option value="${est}" ${est === p.estado ? 'selected' : ''}>${est}</option>`
    ).join('');

    // Lista de productos, uno por línea
    const productosPedido = p.items
        .map(i => `${esc(i.nombre)} x${i.cantidad}`)
        .join('<br>');

    return `
        <tr>
            <td>${formatoFecha(p.fecha)}</td>
            <td>${esc(nombreCliente(p.usuario))}</td>
            <td>${productosPedido}</td>
            <td>${formatoPrecio(p.total)}</td>
            <td>
                <select class="select-estado" data-id="${p._id}"
                        data-actual="${esc(p.estado)}">${opciones}</select>
            </td>
        </tr>`;
}

// Pide todos los pedidos al backend y los dibuja
async function cargarPedidos() {
    try {
        const pedidos = await api('/pedidos', { auth: true });

        // Si no hay pedidos, mostramos un aviso
        if (pedidos.length === 0) {
            contenidoPedidos.innerHTML = '<p class="vacio">Todavía no hay pedidos.</p>';
            return;
        }

        // Ordenamos: los más recientes primero
        pedidos.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

        contenidoPedidos.innerHTML = `
            <div class="tabla-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>Fecha</th><th>Cliente</th><th>Productos</th>
                            <th>Total</th><th>Estado</th>
                        </tr>
                    </thead>
                    <tbody>${pedidos.map(htmlFilaPedido).join('')}</tbody>
                </table>
            </div>`;
    } catch (error) {
        contenidoPedidos.innerHTML = `<p class="vacio">${esc(error.message)}</p>`;
    }
}

// Cuando el admin cambia el estado de un pedido
contenidoPedidos.addEventListener('change', async (e) => {
    const select = e.target.closest('.select-estado');
    if (!select) return;                                 // solo nos importan los selects de estado

    select.disabled = true;                              // evita cambios mientras se guarda
    try {
        // PUT /pedidos/:id/estado
        await api(`/pedidos/${select.dataset.id}/estado`, {
            method: 'PUT',
            body: { estado: select.value },
            auth: true
        });
        select.dataset.actual = select.value;            // recordamos el nuevo estado
        mostrarMensaje('Estado actualizado a ' + select.value);
    } catch (error) {
        select.value = select.dataset.actual;            // si falló, volvemos al estado anterior
        mostrarMensaje(error.message, 'error');
    } finally {
        select.disabled = false;
    }
});

// Al abrir la pestaña "Pedidos", recargamos la lista
document.querySelector('[data-panel="panel-pedidos"]')
    .addEventListener('click', cargarPedidos);


/* ================== INICIO ================== */

// Solo cargamos los productos si de verdad es un administrador
if (esAdmin) cargarProductos();
