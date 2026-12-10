// Objeto encargado de manejar la autenticación.
const Auth = {

    // Obtener el token guardado.
    token() {
        return localStorage.getItem('token');
    },

    // Obtener los datos del usuario.
    usuario() {

        try {

            return JSON.parse(
                localStorage.getItem('usuario') || 'null'
            );

        } catch {

            return null;
        }
    },

    // Comprobar si existe una sesión.
    estaLogueado() {
        return Boolean(this.token() && this.usuario());
    },

    // Comprobar si el usuario es administrador.
    esAdmin() {
        return this.usuario()?.rol === 'admin';
    },

    // Guardar los datos de sesión.
    guardar(token, usuario) {

        localStorage.setItem('token', token);

        localStorage.setItem(
            'usuario',
            JSON.stringify(usuario)
        );
    },

    // Cerrar sesión.
    salir() {

        localStorage.removeItem('token');

        localStorage.removeItem('usuario');

        window.location.href = 'login.html';
    },

    // Proteger páginas según el rol.
    proteger(rol) {

        if (!this.estaLogueado()) {

            window.location.href = 'login.html';

            return false;
        }

        if (rol && this.usuario()?.rol !== rol) {

            window.location.href = 'index.html';

            return false;
        }

        return true;
    }
};