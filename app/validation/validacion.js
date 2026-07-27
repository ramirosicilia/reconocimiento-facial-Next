

export default function validacionForm({
  nombre,
  usuario,
  email,
  contrasena,
  contrasena2
}) { 

    console.log(nombre,usuario,email,contrasena,contrasena2)

  const errores = {};

  // Expresiones regulares
  const regexNombre = /^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]{3,50}$/;
  const regexUsuario = /^[a-zA-Z0-9_]{4,20}$/;
  const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // Nombre
  if (nombre.trim() === "") {
    errores.nombre = "Por favor complete el nombre";
  } else if (!regexNombre.test(nombre.trim())) {
    errores.nombre = "El nombre debe tener entre 3 y 50 letras";
  }

  // Usuario
  if (usuario.trim() === "") {
    errores.usuario = "Por favor complete el usuario";
  } else if (!regexUsuario.test(usuario.trim())) {
    errores.usuario =
      "El usuario debe tener entre 4 y 20 caracteres y solo puede contener letras, números y _";
  }

  // Email
  if (email.trim() === "") {
    errores.email = "Por favor complete el email";
  } else if (!regexEmail.test(email.trim())) {
    errores.email = "Ingrese un email válido";
  }

  // Contraseña
  if (contrasena.trim() === "") {
    errores.contrasena = "Ingrese una contraseña";
  } else if (contrasena.length < 8) {
    errores.contrasena = "La contraseña debe tener al menos 8 caracteres";
  } else if (
    !/(?=.*[a-z])/.test(contrasena) ||
    !/(?=.*[A-Z])/.test(contrasena) ||
    !/(?=.*\d)/.test(contrasena) ||
    !/(?=.*[@$!%*?&.#_-])/.test(contrasena)
  ) {
    errores.contrasena =
      "Debe contener una mayúscula, una minúscula, un número y un carácter especial";
  }

  // Confirmar contraseña
  if (contrasena2.trim() === "") {
    errores.contrasena2 = "Confirme la contraseña";
  } else if (contrasena !== contrasena2) {
    errores.contrasena2 = "Las contraseñas no coinciden";
  }

  return errores;
}