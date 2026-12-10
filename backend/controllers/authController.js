const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');

async function registrar(req, res) {
  try {
    const nombre = String(req.body.nombre || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    if (nombre.length < 2 || !/^\S+@\S+\.\S+$/.test(email) || password.length < 6) {
      return res.status(400).json({ mensaje: 'Nombre, correo valido y contrasena de al menos 6 caracteres son obligatorios' });
    }
    if (await Usuario.findOne({ email })) return res.status(409).json({ mensaje: 'Este correo ya esta registrado' });
    const usuario = await Usuario.create({ nombre, email, password: await bcrypt.hash(password, 10), rol: 'cliente' });
    return res.status(201).json({ mensaje: 'Cuenta creada correctamente', usuario: { id: usuario._id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol } });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ mensaje: 'Este correo ya esta registrado' });
    return res.status(500).json({ mensaje: 'Error al registrar el usuario' });
  }
}

async function login(req, res) {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    if (!email || !password) return res.status(400).json({ mensaje: 'Correo y contrasena son obligatorios' });
    const usuario = await Usuario.findOne({ email }).select('+password');
    if (!usuario || !(await bcrypt.compare(password, usuario.password))) return res.status(401).json({ mensaje: 'Correo o contrasena incorrectos' });
    if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET no esta configurada');
    const token = jwt.sign({ id: usuario._id.toString(), rol: usuario.rol }, process.env.JWT_SECRET, { expiresIn: '1d' });
    return res.status(200).json({ mensaje: 'Inicio de sesion exitoso', token, usuario: { id: usuario._id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol } });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al iniciar sesion' });
  }
}

module.exports = { registrar, login };
