const express = require('express');
const router = express.Router();

const {
    obtenerProductos,
    obtenerProducto,
    crearProducto,
    actualizarProducto,
    eliminarProducto
} = require('../controllers/productoController');

const { verificarToken, verificarAdmin } = require('../middlewares/authMiddleware');

// Obtener todos los productos
router.get('/', obtenerProductos);

// Obtener un producto por ID
router.get('/:id', obtenerProducto);

// Crear un producto (solo administrador)
router.post('/', verificarToken, verificarAdmin, crearProducto);

// Actualizar un producto (solo administrador)
router.put('/:id', verificarToken, verificarAdmin, actualizarProducto);

// Eliminar un producto (solo administrador)
router.delete('/:id', verificarToken, verificarAdmin, eliminarProducto);

module.exports = router;