
const jwt = require('jsonwebtoken');

const verificarToken = (req, res, next) => {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith('Bearer ')) {
        return res.status(401).json({
            mensaje: 'Debes iniciar sesión para continuar'
        });
    }

    const token = authorization.split(' ')[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.usuario = decoded;

        next();
    } catch (error) {
        return res.status(401).json({
            mensaje: 'Token inválido o expirado'
        });
    }
};

const verificarAdmin = (req, res, next) => {
    if (req.usuario.rol !== 'admin') {
        return res.status(403).json({
            mensaje: 'No tienes permisos de administrador'
        });
    }

    next();
};

const verificarCliente = (req, res, next) => {
    if (req.usuario.rol !== 'cliente') {
        return res.status(403).json({
            mensaje: 'Esta acción es exclusiva para clientes'
        });
    }

    next();
};

module.exports = {
    verificarToken,
    verificarAdmin,
    verificarCliente
};
