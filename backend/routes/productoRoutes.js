const router = require('express').Router();
const c = require('../controllers/productoController');
const { verificarToken, verificarRol } = require('../middlewares/authMiddleware');
router.get('/', c.obtenerProductos);
router.get('/:id', c.obtenerProducto);
router.post('/', verificarToken, verificarRol('admin'), c.crearProducto);
router.put('/:id', verificarToken, verificarRol('admin'), c.actualizarProducto);
router.delete('/:id', verificarToken, verificarRol('admin'), c.eliminarProducto);
module.exports = router;
