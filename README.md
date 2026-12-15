# RESTO Experience

Web móvil por establecimiento: el cliente llega desde un NFC/QR y elige entre dejar una reseña en Google o enviar un comentario privado. Incluye panel del equipo.

Las reglas de trabajo y del producto están en [AGENTS.md](AGENTS.md).

## Cómo encenderla en su computador (Windows)

1. Instale Node.js (versión LTS) desde https://nodejs.org si aún no lo tiene.
2. Descargue el código: `git clone https://github.com/tororosso2027/resto-experience.git`
3. Entre a la carpeta: `cd resto-experience`
4. Instale los paquetes (solo la primera vez): `npm.cmd install`
5. Copie `.env.example` como `.env.local` y llene los valores (se necesitan desde la entrega 2).
6. Encienda la app: `npm.cmd run dev`
7. Abra http://localhost:3000 en el navegador.
