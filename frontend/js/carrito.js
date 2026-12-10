// Objeto que administra los productos del carrito.
const Carrito = {

    // Obtener productos guardados.
    obtener() {

        try {

            return JSON.parse(
                localStorage.getItem('pidetech_carrito') || '[]'
            );

        } catch {

            return [];
        }
    },

    // Guardar productos.
    guardar(items) {

        localStorage.setItem(
            'pidetech_carrito',
            JSON.stringify(items)
        );
    },

    // Agregar un producto.
    agregar(producto, cantidad = 1) {

        if (
            !Auth.estaLogueado() ||
            Auth.usuario()?.rol !== 'cliente'
        ) {

            window.location.href = 'login.html';

            return;
        }

        const items = this.obtener();

        const existente = items.find(
            x => x.producto === producto._id
        );

        const nuevaCantidad =
            (existente?.cantidad || 0) + Number(cantidad);

        if (nuevaCantidad > producto.stock) {

            mostrarMensaje(
                `Solo quedan ${producto.stock} unidades disponibles`,
                'error'
            );

            return;
        }

        if (existente) {

            existente.cantidad = nuevaCantidad;

        } else {

            items.push({
                producto: producto._id,
                nombre: producto.nombre,
                precio: producto.precio,
                imagen: producto.imagen,
                stock: producto.stock,
                cantidad: Number(cantidad)
            });
        }

        this.guardar(items);

        mostrarMensaje('Producto agregado al carrito');
    },

    // Eliminar un producto.
    quitar(id) {

        this.guardar(
            this.obtener().filter(x => x.producto !== id)
        );
    },

    // Modificar cantidad.
    cantidad(id, cantidad) {

        const items = this.obtener();

        const item = items.find(
            x => x.producto === id
        );

        if (!item) return;

        item.cantidad = Math.max(
            1,
            Math.min(Number(cantidad) || 1, item.stock)
        );

        this.guardar(items);
    },

    // Calcular el total.
    total() {

        return this.obtener().reduce(
            (s, x) => s + x.precio * x.cantidad,
            0
        );
    }
};