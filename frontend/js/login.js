// Si el usuario ya está logueado, lo mandamos al catálogo
if (Auth.estaLogueado()) window.location.href = 'index.html';

// Elementos de la página
const form = document.getElementById('form-login');
const errorForm = document.getElementById('error-form'); 
const btn = document.getElementById('btn-enviar');

// Muestra un error en el campo indicado
function setError(campo, mensaje) {
    document.getElementById('err-' + campo).textContent = mensaje;
}

// Valida los datos del formulario y muestra errores si los hay
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorForm.classList.remove('visible');
    setError('email', ''); 
    setError('password', '');

    // obtenemos los datos del formulario
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    // Validamos
    let ok = true;
    if (!/^\S+@\S+\.\S+$/.test(email)) {
        setError('email', 'Correo no válido');
        ok = false;
    }
    if (!password) {
        setError('password', 'Escribe tu contraseña');
        ok = false;
    }
    if (!ok) return;

    btn.disabled = true;

    try {
        // Hacemos la llamada a la API para iniciar sesión
        const r = await api('/auth/login', { method: 'POST', body: { email, password } });
        Auth.guardar(r.token, r.usuario);

        // se redirige según el rol del usuario
        window.location.href = r.usuario.rol === 'admin' ? 'admin.html' : 'index.html';
    } catch (error) {
        errorForm.textContent = error.message;
        errorForm.classList.add('visible');
        btn.disabled = false;
    }
});
