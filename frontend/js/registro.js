const formRegistro = document.getElementById('form-registro');

if (formRegistro) {

    if (Auth.estaLogueado()) {
        location.href = 'index.html';
    }

    formRegistro.addEventListener('submit', async e => {

        e.preventDefault();

        const error = document.getElementById('error-form');

        error.textContent = '';

        error.classList.remove('visible');

        const nombre = document.getElementById('nombre').value.trim();

        const email = document.getElementById('email').value.trim();

        const password = document.getElementById('password').value;

        const confirmar = document.getElementById('confirmar').value;

        // Validar información.
        if (
            nombre.length < 2 ||
            !/^\S+@\S+\.\S+$/.test(email) ||
            password.length < 6 ||
            password !== confirmar
        ) {

            error.textContent =
                'Revisa los campos: nombre, correo válido, contraseña de 6 caracteres y confirmación.';

            error.classList.add('visible');

            return;
        }

        const btn = formRegistro.querySelector(
            'button[type="submit"]'
        );

        btn.disabled = true;

        try {

            // Crear cuenta.
            await api('/auth/registro', {
                method: 'POST',
                body: {
                    nombre,
                    email,
                    password
                }
            });

            // Iniciar sesión automáticamente.
            const r = await api('/auth/login', {
                method: 'POST',
                body: {
                    email,
                    password
                }
            });

            Auth.guardar(r.token, r.usuario);

            location.href = 'index.html';

        } catch (err) {

            error.textContent = err.message;

            error.classList.add('visible');

            btn.disabled = false;
        }
    });
}