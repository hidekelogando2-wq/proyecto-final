const router = require('express').Router();
const c = require('../controllers/pedidoController');
const { verificarToken, verificarRol } = require('../middlewares/authMiddleware');
router.use(verificarToken);
router.post('/', verificarRol('cliente'), c.crearPedido);
router.get('/mis-pedidos', verificarRol('cliente'), c.misPedidos);
router.get('/', verificarRol('admin'), c.obtenerPedidos);
router.put('/:id/estado', verificarRol('admin'), c.actualizarEstado);
module.exports = router;
