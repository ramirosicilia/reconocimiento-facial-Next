
"use server";

import { supabase } from "../Lib/DB.js";
import bcrypt from "bcryptjs";


export default async function LoginUser(prevState, formData) {


    console.log("=================================");
    console.log("LOGIN SERVER ACTION");
    console.log("=================================");


    const usuario = String(
        formData.get("usuario") || ""
    );


    const password = String(
        formData.get("password") || ""
    );


    const rostroActual = String(
        formData.get("rostro_actual") || ""
    );


    console.log({
        usuario,
        password,
        rostroTieneDatos: rostroActual.length > 0
    });



    //============================
    // VALIDAR CAMPOS
    //============================


    if(
        usuario === "" ||
        password === ""
    ){

        return {

            success:null,

            error:{
                general:"Complete todos los campos"
            },

            values:{}

        };

    }



    if(rostroActual === ""){


        return {

            success:null,

            error:{
                general:"Debe registrar su rostro"
            },

            values:{}

        };


    }



    //============================
    // BUSCAR USUARIO
    //============================


    const {data:userData,error:userError}=await supabase

.from("usuarios")

.select("*")

.eq("usuario",usuario)

.maybeSingle();



if(userError){

return {

success:null,

error:{
general:userError.message
},

values:{}

};

}



if(!userData){

return {

success:null,

error:{
general:"Usuario incorrecto"
},

values:{}

};

}


//=================================
// VERIFICAR RECONOCIMIENTO FACIAL
//=================================

if(userData.reconocimiento_facial !== true){

return {

success:null,

error:{
general:"Este usuario no tiene reconocimiento facial registrado"
},

values:{}

};

}

    //============================
    // COMPARAR PASSWORD
    //============================


    const passwordCorrecto =
    await bcrypt.compare(
        password,
        userData.contrasena
    );



    if(!passwordCorrecto){


        return {

            success:null,

            error:{
                general:"Contraseña incorrecta"
            },

            values:{}

        };


    }




    //============================
    // COMPARACION FACIAL
    //============================


    const descriptorGuardado =
    userData.rostro_registrado;



    if(!descriptorGuardado){


        return {

            success:null,

            error:{
                general:"Usuario sin rostro registrado"
            },

            values:{}

        };


    }



    const rostro1 =
    JSON.parse(rostroActual);



    const rostro2 =
    JSON.parse(descriptorGuardado);



    let suma = 0;



    for(
        let i = 0;
        i < rostro1.length;
        i++
    ){

        suma += Math.pow(
            rostro1[i] - rostro2[i],
            2
        );

    }



    const distancia =
    Math.sqrt(suma);



    console.log(
        "Distancia facial:",
        distancia
    );



    // limite reconocimiento facial

    if(distancia > 0.5){


        return {

            success: null,
                
            error: {
                general: "El rostro no coincide"
            },
        
            reproducirAudio: true,
        
            values: {}
        
        };


    }




    //============================
    // LOGIN CORRECTO
    //============================


    console.log(
        "LOGIN CORRECTO"
    );



    return {


        success:"Login correcto",


        error:{},


        values:{

            usuario:userData.usuario,

            id:userData.id

        }


    };


}