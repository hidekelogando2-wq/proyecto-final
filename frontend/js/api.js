const API_URL = "http://localhost:3000";

function obtenerToken() {
  return localStorage.getItem("token");
}

function obtenerUsuario() {
  try {
    return JSON.parse(localStorage.getItem("usuario"));
  } catch {
    return null;
  }
}

function cerrarSesion() {
  localStorage.removeItem("token");
  localStorage.removeItem("usuario");
  window.location.href = "index.html";
}

async function apiFetch(endpoint, opciones = {}) {
  const token = obtenerToken();

  const headers = {
    ...(opciones.headers || {})
  };

  if (opciones.body && !(opciones.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const respuesta = await fetch(`${API_URL}${endpoint}`, {
    ...opciones,
    headers
  });

  const texto = await respuesta.text();
  let datos = {};

  try {
    datos = texto ? JSON.parse(texto) : {};
  } catch {
    datos = { mensaje: texto };
  }

  if (!respuesta.ok) {
    throw new Error(
      datos.mensaje || datos.message || `Error HTTP ${respuesta.status}`
    );
  }

  return datos;
}

function formatoPrecio(valor) {
  return Number(valor || 0).toLocaleString("es-DO", {
    style: "currency",
    currency: "DOP",
    minimumFractionDigits: 2
  });
}

function escaparHTML(valor = "") {
  return String(valor).replace(/[&<>"']/g, caracter => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[caracter]);
}

function imagenProducto(producto) {
  return producto.imagen || producto.imagenUrl ||
    producto.urlImagen ||
    "https://placehold.co/600x400?text=PideTech";
}

function actualizarNavegacion() {
  const usuario = obtenerUsuario();
  const authLink = document.getElementById("authLink");
  const adminLink = document.getElementById("adminLink");
  const logoutBtn = document.getElementById("logoutBtn");

  if (authLink && usuario) {
    authLink.textContent = "Mi cuenta";
    authLink.href = "mis-pedidos.html";
  }

  if (adminLink && usuario?.rol === "admin") {
    adminLink.classList.remove("hidden");
  }

  if (logoutBtn && usuario) {
    logoutBtn.classList.remove("hidden");
    logoutBtn.addEventListener("click", cerrarSesion);
  }
}

document.addEventListener("DOMContentLoaded", actualizarNavegacion);