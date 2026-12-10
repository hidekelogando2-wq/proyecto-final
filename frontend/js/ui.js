// Evitar que los datos ingresados se interpreten como HTML.
function esc(valor) {

    return String(valor ?? '').replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c]));
}

// Formatear precios en pesos dominicanos.
function formatoPrecio(valor) {

    return new Intl.NumberFormat('es-DO', {
        style: 'currency',
        currency: 'DOP',
        maximumFractionDigits: 2
    }).format(Number(valor || 0));
}

// Formatear fechas.
function formatoFecha(valor) {

    return new Date(valor).toLocaleString('es-DO', {
        dateStyle: 'medium',
        timeStyle: 'short'
    });
}

// Mostrar notificaciones.
function mostrarMensaje(texto, tipo = 'ok') {

    let caja = document.getElementById('toast');

    if (!caja) {

        caja = document.createElement('div');

        caja.id = 'toast';

        caja.className = 'toast';

        document.body.appendChild(caja);
    }

    caja.textContent = texto;

    caja.dataset.tipo = tipo;

    caja.classList.add('mostrar');

    window.clearTimeout(window.__toastTimer);

    window.__toastTimer = window.setTimeout(() => {

        caja.classList.remove('mostrar');

    }, 3200);
}

// Construir la barra de navegación.
function montarNav() {

    const destino = document.getElementById('navbar');

    if (!destino) return;

    const u = Auth.usuario();

    destino.innerHTML = `
        <div class="nav-inner">

            <a class="logo" href="index.html">
                Pide<span>Tech</span>
            </a>

            <nav>

                <a href="index.html">Catálogo</a>

                ${
                    u?.rol === 'cliente'
                    ? `
                        <a href="carrito.html">Carrito</a>
                        <a href="mis-pedidos.html">Mis pedidos</a>
                    `
                    : ''
                }

                ${
                    u?.rol === 'admin'
                    ? '<a href="admin.html">Administración</a>'
                    : ''
                }

            </nav>

            <div class="nav-user">

                ${
                    u
                    ? `
                        <span>Hola, ${esc(u.nombre)}</span>
                        <button class="btn btn-outline" id="btn-salir">
                            Salir
                        </button>
                    `
                    : `
                        <a class="btn btn-outline" href="login.html">
                            Entrar
                        </a>

                        <a class="btn btn-primary" href="registro.html">
                            Crear cuenta
                        </a>
                    `
                }

            </div>

        </div>
    `;

    // Evento para cerrar sesión.
    document.getElementById('btn-salir')?.addEventListener(
        'click',
        () => Auth.salir()
    );
}

// Mostrar imágenes de productos.
function imagenProducto(src, alt) {

    return `
        <img
            src="${esc(src)}"
            alt="${esc(alt)}"
            loading="lazy"
            onerror="this.src='https://placehold.co/600x420?text=PideTech'"
        >
    `;
}