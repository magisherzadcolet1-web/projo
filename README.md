# projo

**El proyector, en tu bolsillo.** projo pone en el móvil de cada alumno las diapositivas que el profe está proyectando y, al momento, el texto de todo lo que dice. Después, la clase queda guardada para repasarla.

Pruébalo: **https://projo.magisherzadcolet1.workers.dev**

## Cómo se usa

1. El profe abre `/profe`, pone un nombre a la clase y recibe un código de 6 letras (y un QR).
2. Comparte su pantalla (la pestaña o ventana de las diapositivas) y activa el micro.
3. Los alumnos entran con el código o el QR. Ven cada diapositiva nueva y lo que dice el profe, agrupado por diapositiva.

No hay cuentas: el navegador del profe guarda una llave secreta para cada clase. A los alumnos no se les pide nada.
La voz se pasa a texto con el reconocimiento de voz del navegador del profe (Chrome o Edge).
Idiomas: español, inglés, francés y catalán.

## Dos formas de ponerlo en marcha

### En el aula, sin internet (servidor local)

Necesitas [Node.js](https://nodejs.org) 18 o más nuevo. Sin dependencias:

```bash
node servidor.js
```

Abre `http://localhost:4317/profe`. Los móviles tienen que estar en la misma wifi; el panel del profe ya muestra la dirección buena. Las clases se guardan en `datos/`.
En Windows basta con hacer doble clic en `Abrir projo.cmd`.

### En internet (Cloudflare Workers, plan gratuito)

La carpeta `cloudflare/` tiene la misma API sobre Workers + Durable Objects (una base SQLite por clase):

```bash
cd cloudflare
npx wrangler deploy
```

En esta versión las clases se borran solas a los 30 días. Límites para que nadie agote el plan gratuito: 1,9 MB por diapositiva, 150 MB y 20.000 frases por clase, y 10 clases nuevas por hora desde la misma conexión.

## Estructura

- `web/`: la web (HTML, CSS y JS sin compilar).
- `servidor.js`: servidor local en Node, sin dependencias.
- `cloudflare/worker.js`: la versión para Cloudflare.
- `web/assets/config.js`: ajustes (dirección de la API, enlace al código…).

## Origen

projo nació como un proyecto de un hackathon de Georgia Tech y se ha rehecho con permiso de sus autores.

## Licencia

MIT. Ver [LICENSE](LICENSE).

---

**English:** projo puts the teacher's projected slides and a live transcript of what they say on every student's phone. Run `node servidor.js` for a classroom (same wifi), or deploy `cloudflare/` with `npx wrangler deploy` for the internet. MIT licensed.
