"use server";

import {supabase} from "../Lib/DB.js"
import validacionForm from "../validation/validacion.js";
import bcrypt from "bcryptjs";


export default async function createuser(prevState, formdata) {

    console.log("========================================");
    console.log("🚀 SERVER ACTION EJECUTADA");
    console.log("========================================");

    console.log("PrevState:", prevState);
    console.log("FormData:", formdata);

    const name = String(formdata.get("nombre") || "");
    const user = String(formdata.get("usuario") || "");
    const email = String(formdata.get("email") || "");
    const password = String(formdata.get("contrasena") || "");
    const password2 = String(formdata.get("contrasena2") || "");
    const rostro = String(formdata.get("rostro_registrado") || "");

    console.log("📌 Datos recibidos:");
    console.log({
        name,
        user,
        email,
        password,
        password2
    });

    const objectoVerificacion = {
        nombre: name,
        usuario: user,
        email: email,
        contrasena: password,
        contrasena2: password2
    };

    console.log("📌 Objeto para validar:");
    console.log(objectoVerificacion);

    //==============================
    // VALIDACIÓN
    //==============================

    console.log("➡ Ejecutando validación...");

    const errores = validacionForm(objectoVerificacion);

    console.log("Resultado validación:");
    console.log(errores);

    if (Object.keys(errores).length > 0) {

        console.log("❌ Hay errores de validación");

        return {
            success: null,
            error: errores,
            values: {
                nombre: name,
                usuario: user,
                email: email
            }
        };
    }

    console.log("✅ Validación correcta");

    //==============================
    // BUSCAR USUARIO
    //==============================

    console.log("🔍 Buscando usuario...");

    const { data: usuarioExist, error: usuarioError } = await supabase
        .from("usuarios")
        .select("*")
        .eq("usuario", user)
        .maybeSingle();

    console.log("Usuario encontrado:");
    console.log(usuarioExist);

    console.log("Error usuario:");
    console.log(usuarioError);

    //==============================
    // BUSCAR EMAIL
    //==============================

    console.log("🔍 Buscando email...");

    const { data: emailExist, error: emailError } = await supabase
        .from("usuarios")
        .select("*")
        .eq("email", email)
        .maybeSingle();

    console.log("Email encontrado:");
    console.log(emailExist);

    console.log("Error email:");
    console.log(emailError);

    const erroresDuplicados = {};

    if (usuarioExist) {
        erroresDuplicados.usuario = "El usuario ya existe";
    }

    if (emailExist) {
        erroresDuplicados.email = "El email ya está registrado";
    }

    console.log("Errores duplicados:");
    console.log(erroresDuplicados);

    if (Object.keys(erroresDuplicados).length > 0) {

        console.log("❌ Registro duplicado");

        return {
            success: null,
            error: erroresDuplicados,
            values: {
                nombre: name,
                usuario: user,
                email: email
            }
        };
    }

    //==============================
    // HASH
    //==============================

    console.log("🔐 Generando hash...");

    if (rostro === "") {

    return {
        success: null,
        error: {
            general: "Debe registrar un rostro."
        },
        values: {
            nombre: name,
            usuario: user,
            email: email
        }
    };

}

    const hash = await bcrypt.hash(password, 10);

    console.log("Hash generado:");
    console.log(hash);

    //==============================
    // OBJETO
    //==============================

    const objectoBackend = {
        nombre: name,
        usuario: user,
        email: email,
        contrasena: hash,
        reconocimiento_facial: true,
        rostro_registrado:rostro
    };

    console.log("📦 Objeto que se insertará:");
    console.log(objectoBackend);

    //==============================
    // INSERT
    //==============================

    console.log("📤 Insertando usuario...");

    const { data, error } = await supabase
        .from("usuarios")
        .insert([objectoBackend])
        .select();

    console.log("Respuesta INSERT:");

    console.log("DATA:");
    console.log(data);

    console.log("ERROR:");
    console.log(error);

    if (error) {

        console.log("❌ ERROR INSERTANDO");
        console.log(error);

        return {
            success: null,
            error: {
                general: error.message
            },
            values: {
                nombre: name,
                usuario: user,
                email: email
            }
        };
    } 

    
    console.log("✅ INSERT CORRECTO");

    console.log("========================================");
    console.log("FIN SERVER ACTION");
    console.log("========================================");

    return {
        success: "Usuario registrado correctamente",
        error: {},
        values: {
            usuario:user
        }
    };
}