
const express = require('express');
const router = express.Router();

const {
    crearPedido,
    misPedidos,
    obtenerPedidos,
    actualizarEstado
} = require('../controllers/pedidoController');

const {
    verificarToken,
    verificarAdmin,
    verificarCliente
} = require('../middlewares/authMiddleware');

// Todas las rutas requieren autenticación
router.use(verificarToken);

// Rutas del cliente
router.post('/', verificarCliente, crearPedido);
router.get('/mis-pedidos', verificarCliente, misPedidos);

// Rutas del administrador
router.get('/', verificarAdmin, obtenerPedidos);
router.put('/:id/estado', verificarAdmin, actualizarEstado);

module.exports = router;
