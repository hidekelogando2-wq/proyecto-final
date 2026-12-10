
const Pedido = require('../models/Pedido');
const Producto = require('../models/Producto');

const crearPedido = async (req, res) => {
    try {
        const { items } = req.body;

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                mensaje: 'El carrito está vacío'
            });
        }

        // Agrupar productos repetidos
        const cantidades = new Map();

        for (const item of items) {
            if (
                !item.producto ||
                !Number.isInteger(item.cantidad) ||
                item.cantidad < 1
            ) {
                return res.status(400).json({
                    mensaje: 'Los productos o cantidades no son válidos'
                });
            }

            const id = String(item.producto);

            cantidades.set(
                id,
                (cantidades.get(id) || 0) + item.cantidad
            );
        }

        const itemsPedido = [];
        let total = 0;

        // Comprobar stock y calcular precios desde la base de datos
        for (const [id, cantidad] of cantidades) {
            const producto = await Producto.findById(id);

            if (!producto) {
                return res.status(404).json({
                    mensaje: 'Uno de los productos no existe'
                });
            }

            if (producto.stock < cantidad) {
                return res.status(400).json({
                    mensaje: `Stock insuficiente para ${producto.nombre}. Disponible: ${producto.stock}`
                });
            }

            itemsPedido.push({
                producto: producto._id,
                nombre: producto.nombre,
                precio: producto.precio,
                cantidad
            });

            total += producto.precio * cantidad;
        }

        // Descontar existencias
        for (const item of itemsPedido) {
            const actualizado = await Producto.findOneAndUpdate(
                {
                    _id: item.producto,
                    stock: { $gte: item.cantidad }
                },
                {
                    $inc: { stock: -item.cantidad }
                },
                { new: true }
            );

            if (!actualizado) {
                // Devolver las existencias ya descontadas
                for (const anterior of itemsPedido) {
                    if (anterior === item) break;

                    await Producto.updateOne(
                        { _id: anterior.producto },
                        { $inc: { stock: anterior.cantidad } }
                    );
                }

                return res.status(400).json({
                    mensaje: 'El stock cambió. Actualiza tu carrito e intenta nuevamente'
                });
            }
        }

        const pedido = await Pedido.create({
            usuario: req.usuario.id,
            items: itemsPedido,
            total,
            estado: 'pendiente'
        });

        res.status(201).json({
            mensaje: 'Pedido realizado correctamente',
            pedido
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al realizar el pedido',
            error: error.message
        });
    }
};

// Historial del cliente
const misPedidos = async (req, res) => {
    try {
        const pedidos = await Pedido.find({
            usuario: req.usuario.id
        }).sort({ fecha: -1 });

        res.status(200).json(pedidos);

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al consultar tus pedidos'
        });
    }
};

// Todos los pedidos (administrador)
const obtenerPedidos = async (req, res) => {
    try {
        const pedidos = await Pedido.find()
            .populate('usuario', 'nombre email')
            .sort({ fecha: -1 });

        res.status(200).json(pedidos);

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al obtener los pedidos'
        });
    }
};

// Cambiar estado (administrador)
const actualizarEstado = async (req, res) => {
    try {
        const { estado } = req.body;

        const estadosPermitidos = [
            'pendiente',
            'enviado',
            'entregado'
        ];

        if (!estadosPermitidos.includes(estado)) {
            return res.status(400).json({
                mensaje: 'Estado de pedido no válido'
            });
        }

        const pedido = await Pedido.findByIdAndUpdate(
            req.params.id,
            { estado },
            {
                new: true,
                runValidators: true
            }
        );

        if (!pedido) {
            return res.status(404).json({
                mensaje: 'Pedido no encontrado'
            });
        }

        res.status(200).json({
            mensaje: 'Estado actualizado correctamente',
            pedido
        });

    } catch (error) {
        res.status(400).json({
            mensaje: 'No se pudo actualizar el estado'
        });
    }
};

module.exports = {
    crearPedido,
    misPedidos,
    obtenerPedidos,
    actualizarEstado
};
