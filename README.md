# Fuerzas y leyes de Newton — Simulación interactiva

Simulación para **Física y Química de 4.º de ESO** sobre las fuerzas y las tres leyes de Newton:
qué hace una fuerza neta, por qué un objeto sigue moviéndose cuando dejas de empujar y por qué
las fuerzas de acción y reacción son iguales aunque los efectos no lo sean.

Forma parte de [SimulaCiencia](https://simulaciencia.es/simulaciones/fuerzas/), donde tendrá
su guía docente y su ficha de actividades.

## Modos

La escena es un pabellón de noche con un foco, una cinta métrica en el suelo y la estela del
movimiento. A la derecha, el panel de estado con la segunda ley y sus números, y dos gráficas
(fuerza–tiempo y velocidad–tiempo), siempre a la vista y ampliables.

- **Empujar y frenar:** una persona empuja una caja de madera sobre cuatro suelos: sin rozamiento,
  hielo, madera y cemento, cada uno con su coeficiente estático y dinámico. Se elige la fuerza,
  con signo, y la masa. Al soltar, la persona se queda donde suelta y la caja sigue sola o frena.
  El círculo «Fuerzas sobre la caja» muestra la fuerza aplicada, el rozamiento, el peso y la normal
  (apagados al abrir) y la resultante hueca, con la velocidad aparte.
- **Acción y reacción:** dos patinadores (A y B, de masas elegibles) sobre hielo. Puede ser un
  empujón entre los dos o uno de ellos contra la valla. Cada fuerza se dibuja sobre quien la
  recibe y con el color de quien la hace.

En los dos: estela cada 0,5 s, sellos «¡SIGUE SOLA!» e «¡IGUALES!», ritmo con cámara lenta,
pausa y avance, teclado (← → fuerza, S soltar, E empujón, R reiniciar), enlace para la clase
(🔗) y retos opcionales (botón «★ Retos», guardados en el navegador).

## Física

g = 9,8 m/s². La caja se integra con un paso de 1/240 s. En reposo, el rozamiento estático
anula la fuerza aplicada mientras no supere μe · N; en movimiento, el rozamiento dinámico vale
μd · N y se opone a la velocidad. Cuando la velocidad cruza el cero, la caja se para. En el
empujón entre patinadores, la fuerza dura 0,5 s y es igual y opuesta sobre los dos; el hielo
se toma sin rozamiento.

## Uso

Abre `index.html` en un navegador. No necesita instalación ni conexión: incluye
[p5.js](https://p5js.org/) en `js/vendor/`. Tiene cuatro temas visuales (SimulaCiencia, oscuro,
claro y alto contraste) en el botón del engranaje. Por ahora la interfaz está solo en español.

La dirección puede abrir la simulación ya preparada, por ejemplo
`index.html?suelo=ideal&masa=60&fuerza=50`. Parámetros: `modo` (`empujar`, `reaccion`), `suelo`
(`ideal`, `hielo`, `madera`, `cemento`), `masa`, `fuerza`, `caso` (`dos`, `valla`), `ma`, `mb`,
`f` (empujón), `pesonormal`, `estela`, `ritmo`, `pausa`, `retos=1` y `tema`.

## Estructura

| Archivo | Contenido |
|---|---|
| `index.html` | Cabecera, fila de contexto, mandos sobre el lienzo y paneles |
| `css/escena-comun.css`, `js/escena-comun.js`, `js/arranque-comun.js`, `js/dibujo-comun.js`, `js/retos-comun.js` | Plantilla común de las escenas de SimulaCiencia (se copian tal cual) |
| `css/escena.css` | Estilos propios de esta escena |
| `js/fisica.js` | Suelos, caja con rozamiento estático y dinámico, y patinadores |
| `js/dibujo.js` | Dibujos: pabellón, suelos, caja, personas, flechas, círculo de fuerzas, sellos… |
| `js/escena.js` | Retícula, vista, panel de estado, gráficas, animación e interfaz |
| `js/retos.js` | Retos opcionales |
| `js/parametros.js` | Ajustes desde la dirección |
| `js/i18n.js`, `js/i18n-en.js`, `js/i18n-ca.js`, `js/i18n-eu.js`, `js/i18n-gl.js` | Idioma de la interfaz (traducciones pendientes) |
| `js/sello.js`, `js/estadisticas.js` | Sello «simulaciencia.es» y recuento de visitas sin cookies (comunes a todas las simulaciones) |

## Licencia

Juan Ramón Grijota · Código bajo licencia [MIT](LICENSE) y contenido didáctico bajo
[CC BY-SA 4.0](LICENSE-CONTENT.md).
