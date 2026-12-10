const formLogin = document.getElementById('form-login');

if (formLogin) {

    // Redirigir si ya existe una sesión.
    if (Auth.estaLogueado()) {

        location.href = Auth.esAdmin()
            ? 'admin.html'
            : 'index.html';
    }

    formLogin.addEventListener('submit', async e => {

        e.preventDefault();

        const error = document.getElementById('error-form');

        error.textContent = '';

        error.classList.remove('visible');

        const email = document.getElementById('email').value.trim();

        const password = document.getElementById('password').value;

        // Validar los campos.
        if (!/^\S+@\S+\.\S+$/.test(email) || !password) {

            error.textContent =
                'Escribe un correo válido y tu contraseña.';

            error.classList.add('visible');

            return;
        }

        const btn = formLogin.querySelector(
            'button[type="submit"]'
        );

        btn.disabled = true;

        try {

            const r = await api('/auth/login', {
                method: 'POST',
                body: {
                    email,
                    password
                }
            });

            // Guardar sesión.
            Auth.guardar(r.token, r.usuario);

            // Redirigir según el rol.
            location.href = r.usuario.rol === 'admin'
                ? 'admin.html'
                : 'index.html';

        } catch (err) {

            error.textContent = err.message;

            error.classList.add('visible');

            btn.disabled = false;
        }
    });
}