const Auth = {
// Guarda el token y los datos del usuario en localStorage
    guardar(token, usuario) {
        localStorage.setItem('token', token);
        localStorage.setItem('usuario', JSON.stringify(usuario));
    },

    // Devuelve el token guardado si hay, o null si no hay
    token() {
        return localStorage.getItem('token');
    },

    //devuelve el usuario guardado si hay, o null si no hay
    usuario() {
        try {
            return JSON.parse(localStorage.getItem('usuario'));
        } catch (e) {
            return null;
        }
    },

    // true si hay sesión iniciada
    estaLogueado() {
        return !!this.token() && !!this.usuario();
    },

    // true si el usuario es administrador
    esAdmin() {
        const u = this.usuario();
        return !!u && u.rol === 'admin';
    },

    // Cierra la sesión y manda al login
    salir() {
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
        window.location.href = 'login.html'; 
    },

};
