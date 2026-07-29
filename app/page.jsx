"use client"
import styles from "@/app/css/formulario.module.css"
import Link from "next/link"
import { useEffect, useState } from "react"
import { useActionState } from "react"
import CreateUser from "@/app/action/CreateUser.jsx"
import * as faceapi from "face-api.js";
import { useRef } from "react";
import { useRouter } from "next/navigation";



export default function Home() { 

  const [formulario, SetFormulario]=useState({
    nombre:"",
    usuario:"", 
    email:"",
    contrasena:"",
    contrasena2:"",



  }) 

  const videoRef = useRef(null);
const router = useRouter();

  

const [descriptor, setDescriptor] = useState("");

const [modelosCargados, setModelosCargados] = useState(false);

   let initialForm = {
    success: null,
    error: {},
    values: {}
}


  const [state, FormAction] = useActionState(CreateUser, initialForm);

useEffect(() => {

    if (state.success != null) {

        alert(`usuario ${state.values.usuario} ingresado correctamente`);

        SetFormulario({
            nombre: "",
            usuario: "",
            email: "",
            contrasena: "",
            contrasena2: "",
        });

              router.push("/login");

    }

}, [state.success],router);


//======================
// CARGAR MODELOS
//======================

useEffect(() => {

    async function cargarModelos() {

        try {

             await faceapi.nets.ssdMobilenetv1.loadFromUri("/models");

            await faceapi.nets.faceLandmark68Net.loadFromUri("/models");

            await faceapi.nets.faceRecognitionNet.loadFromUri("/models");

            console.log("✅ Modelos cargados");

            setModelosCargados(true);

        } catch (error) {

            console.error("Error cargando modelos:", error);

        }

    }

    cargarModelos();

}, []);


//======================
// INICIAR CAMARA
//======================

useEffect(() => {

    async function iniciarCamara() {

        try {

            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: "user"
                }
            });

            if (videoRef.current) {

                videoRef.current.srcObject = stream;

                console.log("✅ Cámara iniciada");

            }

        } catch (error) {

            console.error("Error cámara:", error);

            alert(error.message);

        }

    }

    if (modelosCargados) {

        iniciarCamara();

    }

}, [modelosCargados]);


//======================
// REGISTRAR ROSTRO
//======================

const registrarRostro = async () => {

    if (!videoRef.current) {

        alert("No existe el video.");

        return;

    }

    if (videoRef.current.readyState !== 4) {

        alert("Espere unos segundos a que cargue la cámara.");

        return;

    }

    console.log("Video ancho:", videoRef.current.videoWidth);
    console.log("Video alto:", videoRef.current.videoHeight);

   const deteccion = await faceapi
    .detectSingleFace(
        videoRef.current,
        new faceapi.SsdMobilenetv1Options({
            minConfidence: 0.3
        })
    )
        .withFaceLandmarks()
        .withFaceDescriptor();

    console.log("Detección:", deteccion);

    if (!deteccion) {

        alert("No se detectó ningún rostro");

        return;

    }

    const vector = JSON.stringify(
        Array.from(deteccion.descriptor)
    );

    setDescriptor(vector);

    console.log("Descriptor generado");

    alert("Rostro registrado correctamente");

};


  return(
  <> 

  <div className={styles.container_form}>

    <form action={FormAction}
onSubmit={(e)=>{

if(descriptor===""){

e.preventDefault();

alert("Primero debe registrar su rostro");

}

}}
className={styles.formulario}>
    
    <label htmlFor="nombre" className={styles.label}>Ingrese su Nombre</label>
    <input className={styles.input} type="text" name="nombre" onChange={(e)=>SetFormulario(prev=>({...prev,[e.target.name]:e.target.value}))} value={formulario.nombre} id="" placeholder="Ruben"/> 
     {state.error.nombre && (
          <p className={styles.errores}>{state.error.nombre}</p>
        )}

    <label htmlFor="apellido" className={styles.label}>Ingrese su usuario</label>
    <input className={styles.input} type="text" name="usuario"  onChange={(e)=>SetFormulario(prev=>({...prev,[e.target.name]:e.target.value}))} value={formulario.usuario} placeholder="Rabado" id=""/>
     {state.error.usuario && (
          <p className={styles.errores}>{state.error.usuario}</p>
        )}

    <label htmlFor="email" className={styles.label}>Ingrese su email</label>
    <input className={styles.input} type="email" name="email"  onChange={(e)=>SetFormulario(prev=>({...prev,[e.target.name]:e.target.value}))} value={formulario.email} id="" placeholder="rabado@gmail.com" />
     {state.error.email && (
          <p className={styles.errores}>{state.error.email}</p>
        )}

    <label htmlFor="contrasena" className={styles.label}>Ingrese su contraseña</label>
    <input className={styles.input} type="password" name="contrasena"  onChange={(e)=>SetFormulario(prev=>({...prev,[e.target.name]:e.target.value}))} value={formulario.contrasena} id="" placeholder="*********" />
     {state.error.nombre && (
          <p className={styles.errores}>{state.error.contrasena}</p>
        )}

    <label htmlFor="contrasena-2" className={styles.label}>Reingrese su contraseña</label>
    <input className={styles.input} type="password" name="contrasena2"  onChange={(e)=>SetFormulario(prev=>({...prev,[e.target.name]:e.target.value}))} value={formulario.contrasena2} id="" placeholder="*****" />
     {state.error.nombre && (
          <p className={styles.errores}>{state.error.contrasena2}</p>
        )} 


        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          width={320}
          height={240}
         />

          <button
          type="button"
          onClick={registrarRostro}
          >
          Registrar rostro
          </button> 

          <input
            type="hidden"
            name="rostro_registrado"
            value={descriptor}
            />

    <input className={styles.enviar} type="submit"  value="enviar" />

     <Link href="/login"className={styles.logueado} >
      🙂¡No estas Logueado!</Link>

   </form>




  </div>

   
  
  </>)
}
