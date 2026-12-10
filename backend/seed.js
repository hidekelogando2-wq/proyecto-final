
require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const Usuario = require('./models/Usuario');
const Producto = require('./models/Producto');
const Pedido = require('./models/Pedido');

const productos = [
    {
        nombre: 'Laptop HP Pavilion 15',
        descripcion: 'Laptop ideal para estudiar, trabajar y realizar múltiples tareas. Pantalla de 15.6 pulgadas.',
        precio: 38999,
        categoria: 'laptops',
        stock: 15,
        imagen: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800'
    },
    {
        nombre: 'Computadora de escritorio Gamer',
        descripcion: 'Computadora de escritorio para videojuegos, programas y trabajos exigentes.',
        precio: 55999,
        categoria: 'computadoras',
        stock: 8,
        imagen: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=800'
    },
    {
        nombre: 'Smartphone Samsung Galaxy',
        descripcion: 'Teléfono inteligente con pantalla de alta resolución y excelentes cámaras.',
        precio: 24999,
        categoria: 'smartphones',
        stock: 20,
        imagen: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800'
    },
    {
        nombre: 'Monitor LED 27 pulgadas',
        descripcion: 'Monitor Full HD ideal para trabajar, estudiar y disfrutar de contenido multimedia.',
        precio: 12999,
        categoria: 'monitores',
        stock: 12,
        imagen: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800'
    },
    {
        nombre: 'Audífonos inalámbricos',
        descripcion: 'Audífonos Bluetooth con diseño moderno y sonido envolvente.',
        precio: 2499,
        categoria: 'audio',
        stock: 30,
        imagen: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800'
    },
    {
        nombre: 'Mouse inalámbrico',
        descripcion: 'Mouse óptico inalámbrico con diseño ergonómico para uso diario.',
        precio: 850,
        categoria: 'accesorios',
        stock: 25,
        imagen: 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=800'
    },
    {
        nombre: 'Teclado mecánico RGB',
        descripcion: 'Teclado mecánico con iluminación RGB para gaming y productividad.',
        precio: 3299,
        categoria: 'accesorios',
        stock: 18,
        imagen: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800'
    },
    {
        nombre: 'Bocina Bluetooth',
        descripcion: 'Bocina portátil inalámbrica con sonido potente.',
        precio: 1999,
        categoria: 'audio',
        stock: 16,
        imagen: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800'
    },
    {
        nombre: 'Smart TV 50 pulgadas',
        descripcion: 'Televisor inteligente con resolución 4K y acceso a aplicaciones de entretenimiento.',
        precio: 32999,
        categoria: 'televisores',
        stock: 7,
        imagen: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=800'
    },
    {
        nombre: 'Memoria USB 64 GB',
        descripcion: 'Memoria USB portátil para almacenar y transportar archivos.',
        precio: 650,
        categoria: 'accesorios',
        stock: 40,
        imagen: 'https://images.unsplash.com/photo-1618410320928-25228d811631?w=800'
    }
];

const sembrar = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        console.log('Conectado a MongoDB');

        // Eliminar datos anteriores
        await Pedido.deleteMany({});
        await Producto.deleteMany({});
        await Usuario.deleteMany({});

        // Insertar productos
        await Producto.insertMany(productos);

        // Crear administrador
        await Usuario.create({
            nombre: 'Administrador PideTech',
            email: 'admin@pidetech.com',
            password: await bcrypt.hash('Admin123', 10),
            rol: 'admin'
        });

        // Crear cliente
        await Usuario.create({
            nombre: 'Cliente PideTech',
            email: 'cliente@pidetech.com',
            password: await bcrypt.hash('Cliente123', 10),
            rol: 'cliente'
        });

        console.log('--------------------------------');
        console.log('PideTech: datos creados correctamente');
        console.log(`${productos.length} productos insertados`);
        console.log('Administrador: admin@pidetech.com');
        console.log('Cliente: cliente@pidetech.com');
        console.log('--------------------------------');

    } catch (error) {
        console.error('Error al sembrar los datos:', error);

        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
};

sembrar();
