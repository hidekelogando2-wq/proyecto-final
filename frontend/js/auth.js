document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  const registroForm = document.getElementById("registroForm");

  if (loginForm) {
    loginForm.addEventListener("submit", iniciarSesion);
  }

  if (registroForm) {
    registroForm.addEventListener("submit", registrarUsuario);
  }
});

function mostrarMensaje(mensaje, tipo = "") {
  const elemento = document.getElementById("authMessage");

  if (elemento) {
    elemento.textContent = mensaje;
    elemento.className = `message ${tipo}`;
  }
}

async function iniciarSesion(evento) {
  evento.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  try {
    mostrarMensaje("Iniciando sesión...");

    const respuesta = await apiFetch("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });

    const token = respuesta.token;
    const usuario = respuesta.usuario || respuesta.user;

    if (!token) {
      throw new Error("El servidor no devolvió un token.");
    }

    localStorage.setItem("token", token);

    if (usuario) {
      localStorage.setItem("usuario", JSON.stringify(usuario));
    }

    mostrarMensaje("Inicio de sesión exitoso.", "success");

    setTimeout(() => {
      window.location.href =
        usuario?.rol === "admin" ? "admin.html" : "index.html";
    }, 700);

  } catch (error) {
    mostrarMensaje(error.message, "error");
  }
}

async function registrarUsuario(evento) {
  evento.preventDefault();

  const nombre = document.getElementById("nombre").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  try {
    mostrarMensaje("Creando cuenta...");

    await apiFetch("/auth/registro", {
      method: "POST",
      body: JSON.stringify({ nombre, email, password })
    });

    mostrarMensaje(
      "Cuenta creada correctamente. Ahora puedes iniciar sesión.",
      "success"
    );

    document.getElementById("registroForm").reset();

    setTimeout(() => {
      window.location.href = "login.html";
    }, 1200);

  } catch (error) {
    mostrarMensaje(error.message, "error");
  }
}