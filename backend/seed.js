require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Usuario = require('./models/Usuario');
const Producto = require('./models/Producto');
const Pedido = require('./models/Pedido');

const productos = [
  { nombre: 'Laptop HP Pavilion 15', descripcion: 'Laptop para estudiar, trabajar y realizar multiples tareas.', precio: 38999, categoria: 'laptops', stock: 15, imagen: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=900' },
  { nombre: 'PC Gamer RGB', descripcion: 'Computadora de escritorio para videojuegos y trabajo exigente.', precio: 55999, categoria: 'computadoras', stock: 8, imagen: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=900' },
  { nombre: 'Smartphone Galaxy', descripcion: 'Telefono inteligente con pantalla de alta resolucion.', precio: 24999, categoria: 'smartphones', stock: 20, imagen: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=900' },
  { nombre: 'Monitor LED 27 pulgadas', descripcion: 'Monitor Full HD para trabajo, estudio y entretenimiento.', precio: 12999, categoria: 'monitores', stock: 12, imagen: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=900' },
  { nombre: 'Audifonos inalambricos', descripcion: 'Audifonos Bluetooth con sonido envolvente.', precio: 2499, categoria: 'audio', stock: 30, imagen: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900' },
  { nombre: 'Mouse inalambrico', descripcion: 'Mouse optico ergonomico para uso diario.', precio: 850, categoria: 'accesorios', stock: 25, imagen: 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=900' },
  { nombre: 'Teclado mecanico RGB', descripcion: 'Teclado mecanico retroiluminado para gaming y productividad.', precio: 3299, categoria: 'accesorios', stock: 18, imagen: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=900' },
  { nombre: 'Bocina Bluetooth', descripcion: 'Bocina portatil inalambrica con sonido potente.', precio: 1999, categoria: 'audio', stock: 16, imagen: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=900' }
];

async function sembrar() {
  try {
    if (!process.env.MONGODB_URI) throw new Error('Configura MONGODB_URI en backend/.env');
    await mongoose.connect(process.env.MONGODB_URI);
    await Pedido.deleteMany({});
    await Producto.deleteMany({});
    await Usuario.deleteMany({});
    await Producto.insertMany(productos);
    await Usuario.create([
      { nombre: 'Administrador PideTech', email: 'admin@pidetech.com', password: await bcrypt.hash('Admin123', 10), rol: 'admin' },
      { nombre: 'Cliente PideTech', email: 'cliente@pidetech.com', password: await bcrypt.hash('Cliente123', 10), rol: 'cliente' }
    ]);
    console.log('Seed completado: 8 productos, 1 admin y 1 cliente.');
    console.log('Admin: admin@pidetech.com / Admin123');
    console.log('Cliente: cliente@pidetech.com / Cliente123');
  } catch (error) {
    console.error('Error al ejecutar seed:', error.message);
    process.exitCode = 1;
  } finally { await mongoose.disconnect(); }
}
sembrar();
