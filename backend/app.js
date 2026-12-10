require('dotenv').config();
const express = require('express');
const cors = require('cors');
const conectarDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const productoRoutes = require('./routes/productoRoutes');
const pedidoRoutes = require('./routes/pedidoRoutes');

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.get('/', (req, res) => res.status(200).json({ mensaje: 'API PideTech funcionando', estado: 'ok' }));
app.get('/health', (req, res) => res.status(200).json({ estado: 'ok' }));
app.use('/auth', authRoutes);
app.use('/productos', productoRoutes);
app.use('/pedidos', pedidoRoutes);
app.use((req, res) => res.status(404).json({ mensaje: 'Ruta no encontrada' }));
app.use((err, req, res, next) => { console.error(err); res.status(500).json({ mensaje: 'Error interno del servidor' }); });

const PORT = process.env.PORT || 3000;
conectarDB().then(() => app.listen(PORT, () => console.log(`PideTech API lista en http://localhost:${PORT}`)))
  .catch(error => { console.error('No se pudo iniciar el servidor:', error.message); process.exit(1); });
