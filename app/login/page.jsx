"use client";

import styles from "../css/login.module.css";
import { useRouter } from "next/navigation";
import Link from "next/link";
import LoginUser from "../action/LoginUser";
import { useEffect, useRef, useState } from "react";
import { useActionState } from "react";
import * as faceapi from "face-api.js";


export default function Login() {
    const initialState = {
        success: null,
        error: {},
        values: {},
        descriptorBD: null
    };

    const [state, FormAction] = useActionState(LoginUser, initialState);

    const [usuario, setUsuario] = useState("");
    const [password, setPassword] = useState("");
    const [rostroActual, setRostroActual] = useState("");
    const [modelosCargados, setModelosCargados] = useState(false);
    const [cargando, setCargando] = useState(false);


    const videoRef = useRef(null);
    const router = useRouter();
    const audioRef = useRef(null);

    //==========================
    // RESPUESTA DEL BACKEND
    //==========================
   useEffect(() => {


    if(state.success){

        alert(
            `Bienvenido ${state.values.usuario}`
        );


        router.push("https://www.youtube.com");


    }


    if(state.error?.general){

    if(state.reproducirAudio && audioRef.current){
        audioRef.current.currentTime = 0;
        audioRef.current.play();
    }

    alert(state.error.general);

}


},[state, router]);
    //==========================
    // CARGAR MODELOS
    //==========================
    useEffect(() => {
        async function cargarModelos() {
            try {
                await faceapi.nets.ssdMobilenetv1.loadFromUri("/models");
                await faceapi.nets.faceLandmark68Net.loadFromUri("/models");
                await faceapi.nets.faceRecognitionNet.loadFromUri("/models");

                console.log("Modelos cargados");
                setModelosCargados(true);
            } catch (error) {
                console.log(error);
            }
        }

        cargarModelos();
    }, []);

    //==========================
    // INICIAR CAMARA
    //==========================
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
                }
            } catch (error) {
                console.log(error);
                alert(error.message);
            }
        }

        if (modelosCargados) {
            iniciarCamara();
        }
    }, [modelosCargados]);

    //==========================
    // CAPTURAR ROSTRO
    //==========================
    const registrarRostro = async () => {
        if (!videoRef.current) {
            return;
        }

        if (videoRef.current.readyState !== 4) {
            alert("Espere unos segundos.");
            return;
        }

        setCargando(true);

        try {
            const deteccion = await faceapi
                .detectSingleFace(
                    videoRef.current,
                    new faceapi.SsdMobilenetv1Options({
                        minConfidence: 0.3
                    })
                )
                .withFaceLandmarks()
                .withFaceDescriptor();

            if (!deteccion) {
                alert("No se detectó ningún rostro.");
                setCargando(false);
                return;
            }

            const descriptor = JSON.stringify(
                Array.from(deteccion.descriptor)
            );

            setRostroActual(descriptor);
            alert("Rostro capturado correctamente.");
        } catch (error) {
            console.log(error);
            alert("Error capturando el rostro.");
        }

        setCargando(false);
    };

    

    return (
        <>
            <div className={styles.container_login}>
                <form className={styles.login}
                    action={(formData)=>{
                    
                    
                    if(rostroActual===""){
                    
                    alert("Primero capture su rostro");
                    
                    return;
                    
                    }


                    FormAction(formData);


                    }}>
                    <label className={styles.label}>
                        Ingrese su usuario
                    </label>

                    <input
                        className={styles.input}
                        type="text"
                        name="usuario"
                        value={usuario}
                        onChange={(e) => setUsuario(e.target.value)}
                        placeholder="Rabado"
                    />

                    <label className={styles.label}>
                        Ingrese su contraseña
                    </label>

                    <input
                        className={styles.input}
                        type="password"
                        name="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="********"
                    />

                    <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        width={320}
                        height={240}
                    />

                    <audio ref={audioRef}>
                  <source src="/audio/audio-acceso-denegado.ogg" type="audio/mpeg" />
                    </audio>

                    <button type="button" onClick={registrarRostro}>
                        Registrar rostro
                    </button>

                    <input
                        type="hidden"
                        name="rostro_actual"
                        value={rostroActual}
                    />

                    <input
                        className={styles.enviar}
                        type="submit"
                        value="Ingresar"
                    />

                    <Link href="/" className={styles.logueado}>
                        🙂 Volver
                    </Link>
                </form>
            </div>
        </>
    );
}
