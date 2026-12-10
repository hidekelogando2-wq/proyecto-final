// Función principal para realizar solicitudes HTTP.
async function api(ruta, opciones = {}) {

    const config = {
        method: opciones.method || 'GET',
        headers: {}
    };

    // Agregar token cuando la ruta requiere autenticación.
    if (opciones.auth) {

        const token = Auth.token();

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    }

    // Preparar el contenido que se enviará.
    if (opciones.body !== undefined) {

        if (opciones.body instanceof FormData) {

            config.body = opciones.body;

        } else {

            config.headers['Content-Type'] = 'application/json';

            config.body = JSON.stringify(opciones.body);
        }
    }

    let respuesta;

    try {

        respuesta = await fetch(`${API_URL}${ruta}`, config);

    } catch (error) {

        throw new Error(
            'No se pudo conectar con el servidor. Verifica que el backend esté encendido.'
        );
    }

    // Convertir la respuesta a JSON.
    const datos = await respuesta.json().catch(() => ({}));

    // Detectar errores HTTP.
    if (!respuesta.ok) {

        throw new Error(
            datos.mensaje || `Error HTTP ${respuesta.status}`
        );
    }

    return datos;
}