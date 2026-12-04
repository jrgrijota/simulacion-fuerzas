// RETOS de la escena «Fuerzas y leyes de Newton». Lo común está en js/retos-comun.js (crearRetos).
// Aquí solo van los retos; las condiciones que los cumplen están en js/escena.js (comprobarRetos). Sin álbum.
const RETOS_ESCENA = crearRetos({
    clave: 'simulaciencia-fuerzas-retos',
    retos: [
        { id: 'crucero', txt: 'Velocidad de crucero: en madera, mantén la caja 3 s a velocidad constante mientras la empujas.', pista: 'La resultante tiene que ser cero: empuja con lo mismo que frena el rozamiento.' },
        { id: 'aparca', txt: 'Aparca en la línea: deja la caja parada entre 7,9 m y 8,1 m.', pista: 'Mira la cinta métrica. Suéltala a tiempo.' },
        { id: 'arranque', txt: 'Arranque difícil: mueve una caja de 50 kg sobre cemento.', pista: 'El rozamiento estático puede llegar a μe · m · g.' },
        { id: 'frenada', txt: 'Frenada limpia: en el hielo, frena la caja empujando al revés sin que vuelva hacia atrás.' },
        { id: 'triple', txt: 'El triple de rápido: en «Acción y reacción», haz que A salga justo al triple de velocidad que B.' },
    ],
});
