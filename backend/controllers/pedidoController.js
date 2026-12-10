const mongoose = require('mongoose');
const Pedido = require('../models/Pedido');
const Producto = require('../models/Producto');

async function crearPedido(req, res) {
  const session = await mongoose.startSession();
  try {
    const items = req.body.items;
    if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ mensaje: 'El carrito esta vacio' });
    const cantidades = new Map();
    for (const item of items) {
      if (!mongoose.isValidObjectId(item.producto) || !Number.isInteger(Number(item.cantidad)) || Number(item.cantidad) < 1) return res.status(400).json({ mensaje: 'Producto o cantidad no valida' });
      const id = String(item.producto);
      cantidades.set(id, (cantidades.get(id) || 0) + Number(item.cantidad));
    }
    let pedidoCreado;
    await session.withTransaction(async () => {
      const lineas = [];
      let total = 0;
      for (const [id, cantidad] of cantidades) {
        const producto = await Producto.findById(id).session(session);
        if (!producto) throw Object.assign(new Error('Uno de los productos no existe'), { status: 404 });
        if (producto.stock < cantidad) throw Object.assign(new Error(`Stock insuficiente para ${producto.nombre}. Disponible: ${producto.stock}`), { status: 400 });
        lineas.push({ producto: producto._id, nombre: producto.nombre, precio: producto.precio, cantidad });
        total += producto.precio * cantidad;
      }
      for (const linea of lineas) {
        const actualizado = await Producto.findOneAndUpdate({ _id: linea.producto, stock: { $gte: linea.cantidad } }, { $inc: { stock: -linea.cantidad } }, { new: true, session });
        if (!actualizado) throw Object.assign(new Error('El stock cambio durante la compra. Actualiza el carrito.'), { status: 400 });
      }
      const docs = await Pedido.create([{ usuario: req.usuario.id, items: lineas, total, estado: 'pendiente' }], { session });
      pedidoCreado = docs[0];
    });
    return res.status(201).json({ mensaje: 'Pedido realizado correctamente', pedido: pedidoCreado });
  } catch (error) {
    return res.status(error.status || 500).json({ mensaje: error.message || 'Error al realizar el pedido' });
  } finally { await session.endSession(); }
}

async function misPedidos(req, res) {
  try { const pedidos = await Pedido.find({ usuario: req.usuario.id }).sort({ fecha: -1 }); return res.status(200).json(pedidos); }
  catch (error) { return res.status(500).json({ mensaje: 'Error al consultar tus pedidos' }); }
}

async function obtenerPedidos(req, res) {
  try { const pedidos = await Pedido.find().populate('usuario', 'nombre email').sort({ fecha: -1 }); return res.status(200).json(pedidos); }
  catch (error) { return res.status(500).json({ mensaje: 'Error al obtener los pedidos' }); }
}

async function actualizarEstado(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ mensaje: 'ID de pedido invalido' });
    const { estado } = req.body;
    if (!['pendiente', 'enviado', 'entregado'].includes(estado)) return res.status(400).json({ mensaje: 'Estado no valido' });
    const pedido = await Pedido.findByIdAndUpdate(req.params.id, { estado }, { new: true, runValidators: true });
    if (!pedido) return res.status(404).json({ mensaje: 'Pedido no encontrado' });
    return res.status(200).json({ mensaje: 'Estado actualizado correctamente', pedido });
  } catch (error) { return res.status(400).json({ mensaje: 'No se pudo actualizar el estado' }); }
}

module.exports = { crearPedido, misPedidos, obtenerPedidos, actualizarEstado };
