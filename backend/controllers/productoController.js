const mongoose = require('mongoose');
const Producto = require('../models/Producto');

function validarDatos(datos, parcial = false) {
  const obligatorios = ['nombre', 'descripcion', 'precio', 'categoria', 'stock', 'imagen'];
  if (!parcial && obligatorios.some(k => datos[k] === undefined || datos[k] === '')) return 'Todos los campos son obligatorios';
  if (datos.precio !== undefined && !(Number(datos.precio) > 0)) return 'El precio debe ser mayor que cero';
  if (datos.stock !== undefined && (!Number.isInteger(Number(datos.stock)) || Number(datos.stock) < 0)) return 'El stock debe ser un entero no negativo';
  if (datos.imagen !== undefined && !/^https?:\/\//i.test(String(datos.imagen))) return 'La imagen debe ser una URL publica HTTP o HTTPS';
  return null;
}

async function obtenerProductos(req, res) {
  try {
    const filtro = {};
    if (req.query.buscar) filtro.nombre = { $regex: String(req.query.buscar).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
    if (req.query.categoria) filtro.categoria = String(req.query.categoria).trim().toLowerCase();
    const productos = await Producto.find(filtro).sort({ fechaCreacion: -1 });
    return res.status(200).json(productos);
  } catch (error) { return res.status(500).json({ mensaje: 'Error al obtener los productos' }); }
}

async function obtenerProducto(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ mensaje: 'ID de producto invalido' });
    const producto = await Producto.findById(req.params.id);
    if (!producto) return res.status(404).json({ mensaje: 'Producto no encontrado' });
    return res.status(200).json(producto);
  } catch (error) { return res.status(500).json({ mensaje: 'Error al obtener el producto' }); }
}

async function crearProducto(req, res) {
  try {
    const error = validarDatos(req.body);
    if (error) return res.status(400).json({ mensaje: error });
    const producto = await Producto.create({ ...req.body, precio: Number(req.body.precio), stock: Number(req.body.stock), categoria: String(req.body.categoria).trim().toLowerCase() });
    return res.status(201).json({ mensaje: 'Producto creado correctamente', producto });
  } catch (error) { return res.status(400).json({ mensaje: 'No se pudo crear el producto', detalle: error.message }); }
}

async function actualizarProducto(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ mensaje: 'ID de producto invalido' });
    const error = validarDatos(req.body, true);
    if (error) return res.status(400).json({ mensaje: error });
    const datos = { ...req.body };
    if (datos.precio !== undefined) datos.precio = Number(datos.precio);
    if (datos.stock !== undefined) datos.stock = Number(datos.stock);
    if (datos.categoria !== undefined) datos.categoria = String(datos.categoria).trim().toLowerCase();
    const producto = await Producto.findByIdAndUpdate(req.params.id, datos, { new: true, runValidators: true });
    if (!producto) return res.status(404).json({ mensaje: 'Producto no encontrado' });
    return res.status(200).json({ mensaje: 'Producto actualizado correctamente', producto });
  } catch (error) { return res.status(400).json({ mensaje: 'No se pudo actualizar el producto', detalle: error.message }); }
}

async function eliminarProducto(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ mensaje: 'ID de producto invalido' });
    const producto = await Producto.findByIdAndDelete(req.params.id);
    if (!producto) return res.status(404).json({ mensaje: 'Producto no encontrado' });
    return res.status(200).json({ mensaje: 'Producto eliminado correctamente' });
  } catch (error) { return res.status(500).json({ mensaje: 'Error al eliminar el producto' }); }
}

module.exports = { obtenerProductos, obtenerProducto, crearProducto, actualizarProducto, eliminarProducto };
