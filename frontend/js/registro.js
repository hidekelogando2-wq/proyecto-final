// Si el usuario ya está logueado, lo mandamos al catálogo
if (Auth.estaLogueado()) window.location.href = 'index.html';

// Elementos de la página
const form = document.getElementById('form-registro');
const errorForm = document.getElementById('error-form');
const btn = document.getElementById('btn-enviar');

// Muestra un error en el campo indicado
function setError(campo, mensaje) {
    document.getElementById('err-' + campo).textContent = mensaje;
}

// Valida los datos del formulario y muestra errores si los hay
function validar(d) {
    // limpiamos todos los errores anteriores
    ['nombre', 'email', 'password', 'confirmar'].forEach(c => setError(c, ''));
    let ok = true;

    if (d.nombre.length < 2) {
        setError('nombre', 'Escribe tu nombre');
        ok = false;
    }
    if (!/^\S+@\S+\.\S+$/.test(d.email)) {
        setError('email', 'Correo no válido');
        ok = false;
    }
    if (d.password.length < 6) {
        setError('password', 'Mínimo 6 caracteres');
        ok = false;
    }
    if (d.password !== d.confirmar) {
        setError('confirmar', 'Las contraseñas no coinciden');
        ok = false;
    }
    return ok;
}
// Cuando el usuario envía el formulario, hacemos la llamada a la API
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorForm.classList.remove('visible');

    // obtenemos los datos del formulario
    const datos = {
        nombre: document.getElementById('nombre').value.trim(),
        email: document.getElementById('email').value.trim(),
        password: document.getElementById('password').value,
        confirmar: document.getElementById('confirmar').value
    };
    if (!validar(datos)) return;                  

    btn.disabled = true; 

    try {
        //registramos al usuario
        await api('/auth/registro', {
            method: 'POST',
            body: { nombre: datos.nombre, email: datos.email, password: datos.password }
        });

        //el registro no devuelve token, así que iniciamos sesión automáticamente
        const r = await api('/auth/login', {
            method: 'POST',
            body: { email: datos.email, password: datos.password }
        });

        Auth.guardar(r.token, r.usuario);
        window.location.href = 'index.html';
        
    } catch (error) {
        errorForm.textContent = error.message;
        errorForm.classList.add('visible');
        btn.disabled = false;
    }
});
