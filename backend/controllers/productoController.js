
const Producto = require('../models/Producto');

const obtenerProductos = async (req, res) => {
    try {
        const { buscar, categoria } = req.query;

        const filtros = {};

        if (buscar) {
            filtros.nombre = {
                $regex: buscar,
                $options: 'i'
            };
        }

        if (categoria) {
            filtros.categoria = categoria.toLowerCase();
        }

        const productos = await Producto.find(filtros)
            .sort({ fechaCreacion: -1 });

        res.status(200).json(productos);

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al obtener productos'
        });
    }
};

const obtenerProducto = async (req, res) => {
    try {
        const producto = await Producto.findById(req.params.id);

        if (!producto) {
            return res.status(404).json({
                mensaje: 'Producto no encontrado'
            });
        }

        res.status(200).json(producto);

    } catch (error) {
        res.status(400).json({
            mensaje: 'ID de producto inválido'
        });
    }
};

const crearProducto = async (req, res) => {
    try {
        const { nombre, descripcion, precio, categoria, stock, imagen } = req.body;

        if (!nombre || !descripcion || !precio || !categoria || stock === undefined || !imagen) {
            return res.status(400).json({
                mensaje: 'Todos los campos son obligatorios'
            });
        }

        const producto = await Producto.create({
            nombre,
            descripcion,
            precio,
            categoria,
            stock,
            imagen
        });

        res.status(201).json({
            mensaje: 'Producto creado correctamente',
            producto
        });

    } catch (error) {
        res.status(400).json({
            mensaje: 'No se pudo crear el producto',
            error: error.message
        });
    }
};

const actualizarProducto = async (req, res) => {
    try {
        const producto = await Producto.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!producto) {
            return res.status(404).json({
                mensaje: 'Producto no encontrado'
            });
        }

        res.status(200).json({
            mensaje: 'Producto actualizado correctamente',
            producto
        });

    } catch (error) {
        res.status(400).json({
            mensaje: 'No se pudo actualizar el producto',
            error: error.message
        });
    }
};

const eliminarProducto = async (req, res) => {
    try {
        const producto = await Producto.findByIdAndDelete(req.params.id);

        if (!producto) {
            return res.status(404).json({
                mensaje: 'Producto no encontrado'
            });
        }

        res.status(200).json({
            mensaje: 'Producto eliminado correctamente'
        });

    } catch (error) {
        res.status(400).json({
            mensaje: 'ID de producto inválido'
        });
    }
};

module.exports = {
    obtenerProductos,
    obtenerProducto,
    crearProducto,
    actualizarProducto,
    eliminarProducto
};
