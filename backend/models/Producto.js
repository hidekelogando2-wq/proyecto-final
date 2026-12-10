const mongoose = require('mongoose');

const productoSchema = new mongoose.Schema({
  nombre: { type: String, required: true, trim: true, maxlength: 120 },
  descripcion: { type: String, required: true, trim: true, maxlength: 1500 },
  precio: { type: Number, required: true, min: [0.01, 'El precio debe ser mayor que cero'] },
  categoria: { type: String, required: true, trim: true, lowercase: true },
  stock: { type: Number, required: true, min: 0, validate: Number.isInteger },
  imagen: { type: String, required: true, trim: true },
  fechaCreacion: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Producto', productoSchema);
