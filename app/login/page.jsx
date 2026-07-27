
"use client";


import styles from "../css/login.module.css"
import Link from "next/link"





export default function login() {




    return(
    
    <> 
    <div className={styles.container_login}>

    <form className={styles.login}> 
  
    
    <label htmlFor="apellido" className={styles.label}>Ingrese su usuario</label>
    <input className={styles.input} type="text" name="usuario" placeholder="Rabado" id=""/>
    
    <label htmlFor="contrasena" className={styles.label}>Ingrese su contraseña</label>
    <input className={styles.input} type="password" name="" id="" placeholder="*********" />
    
    <input className={styles.enviar} type="submit" value="enviar" />

     <Link href="/"className={styles.logueado} > 
      🙂¡volver!</Link>

   </form>




  </div>
    
    
    
    
    
    
    </>)
    
}



