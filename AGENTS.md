# AGENTS.md — Contrato de trabajo con la IA

Estas reglas aplican a cualquier asistente de IA que trabaje en este proyecto. Se deben seguir siempre.

## Proyecto
- **Nombre:** RESTO Experience (de RESTO Creative Studio)
- **Para qué sirve:** El cliente de un restaurante o café toca un NFC o escanea un QR en la mesa y llega a la página del establecimiento. Ahí elige, con el mismo peso visual, entre dejar una reseña en Google o enviar un comentario privado al establecimiento (categorías + texto, sin nombre ni correo). El equipo ve los comentarios y las cifras en un panel.
- **Dueño:** Andrew. No sabe programar.
- **Piloto:** BRUMA Café (negocio ficticio).

## Reglas del producto (no cambiar sin aprobación de Andrew)
- **Nunca** condicionar la ruta a Google a que el cliente esté satisfecho. Las dos rutas se ofrecen siempre, con igual jerarquía.
- Trato de **"usted"** en toda la experiencia.
- Para enviar un comentario se exige **al menos una categoría y un texto**.
- No se pide nombre, correo ni ningún dato personal al cliente.
- La pantalla de confirmación aparece **solo** si el comentario se guardó bien.
- Textos aprobados: "Seleccione al menos una categoría.", "Escriba su comentario antes de enviarlo.", "No pudimos enviar su comentario. Inténtelo de nuevo.", "Volver al inicio", "← Atrás", "Esperamos verle pronto.". La referencia completa es la demo V1 validada el 15-dic-2026.
- **No tocar nada de RESTO Radar** (otra app de la misma cuenta de GitHub).

## Comunicación
- Habla siempre en español.
- Explica lo que haces con palabras simples: el dueño del proyecto no sabe programar.

## Forma de trabajar
- Antes de escribir código, haz preguntas para entender bien lo que se necesita.
- Propón un plan corto y **espera a que sea aprobado** antes de empezar.
- Trabaja por entregas pequeñas y numeradas, y explica qué cambió en cada una.

## Permisos
- Pide permiso antes de **instalar programas** (incluye paquetes de npm u otras herramientas).
- Pide permiso antes de **borrar archivos**.
- Pide permiso antes de **cambiar la base de datos** (tablas, columnas o datos) y antes de **publicar** en producción.

## Tecnología
- App web simple con **Next.js**, **TypeScript** y **Tailwind CSS**.
- La app debe verse bien en el **celular** (diseño adaptable a pantallas pequeñas).
- Base de datos en **Supabase**; publicación en **Vercel**; código en **GitHub**.

## Claves y datos personales
- Las claves van solo en `.env.local` (computador) y en Vercel. **Nunca** se suben a GitHub ni se escriben en el código, en archivos de prueba o en mensajes.
- `.env.example` lista los nombres de las variables, sin valores. Si agregas una variable nueva, agrégala ahí y en la tabla de abajo.
- La clave secreta de Supabase solo se usa en el servidor; nunca llega al navegador.
- La app no pide datos personales. Las visitas y clics se cuentan sin guardar IP ni identificar a la persona (Ley 1581 de 2012, Colombia).

## Despliegue (GitHub, Vercel y Supabase)

### GitHub
- **Repositorio:** tororosso2027/resto-experience (privado)
- **Rama principal:** `main`. Lo que llega a `main` es lo que se publica.
- Los archivos `.env*` están en `.gitignore` (excepto `.env.example`).

### Vercel
- **Proyecto en Vercel:** resto-experience. **Dirección publicada:** https://resto-experience-resto21.vercel.app
- Conectado al repositorio de GitHub: sí. Si sí, cada cambio en `main` se publica solo.
- Las variables de entorno van en Vercel > Settings > Environment Variables.
- Después de cambiar una variable hay que volver a publicar: Deployments > menú (⋯) de la última publicación > **Redeploy**.
- Acceso al panel: **contraseña única del equipo** (`CLAVE_EQUIPO`). La experiencia del cliente es pública.
- Para sacar a alguien del equipo: cambiar `CLAVE_EQUIPO` y `SECRETO_SESION` en Vercel, hacer Redeploy y compartir la contraseña nueva solo por un canal privado.

### Supabase
- **Proyecto en Supabase:** resto-experience. **Región:** East US (confirmar en Project Settings > General)
- Seguridad por filas (RLS) activada en todas las tablas.
- `supabase/esquema.sql` crea las tablas y `supabase/datos_iniciales.sql` carga los catálogos. Se ejecutan en Supabase > SQL Editor.
- Los cambios posteriores van en `supabase/migraciones/`, numerados (`002_...sql`, `003_...sql`) y se aplican en orden. Cada uno debe poder ejecutarse más de una vez sin dañar nada.
- **Tablas principales:** establecimientos, categorias, comentarios, eventos (visitas y clics). Migraciones: 002_permisos_servidor.sql (aplicada), 003_marca_establecimiento.sql (logo y colores por establecimiento).

### Variables de entorno
| Nombre | Qué es |
|---|---|
| `SUPABASE_URL` | Project URL de Supabase |
| `SUPABASE_SECRET_KEY` | Clave secreta (service_role) de Supabase. Solo servidor |
| `CLAVE_EQUIPO` | Contraseña única del equipo para entrar al panel |
| `SECRETO_SESION` | Frase larga al azar para firmar la sesión. Cambiarla cierra la sesión de todos |
| `ZONA_HORARIA` | Opcional. Por defecto `America/Bogota` |

La app no usa IA, por eso no lleva `ANTHROPIC_API_KEY`, `MODELO_IA` ni `LIMITE_IA_USD_MES`.

## Al terminar algo
- Explica exactamente, paso a paso, cómo abrirlo y probarlo en el navegador
  (qué comando correr, qué dirección abrir, qué hacer para comprobar que funciona).
- En Windows, el comando para encender la app es `npm.cmd run dev` (en PowerShell) y se abre en http://localhost:3000.
- Si el cambio necesita algo en Supabase o en Vercel (una migración, una variable nueva, un Redeploy), dilo con los pasos exactos.
