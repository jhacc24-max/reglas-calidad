# Lenguaje de movimiento (resumen)

Tokens listos en `motion.tokens.css` (velocidades, curvas, nivel estándar o expresivo, movimiento reducido). Nunca duraciones ni curvas sueltas. Nivel sutil: no se usa.

## Las cinco materias
| Materia | Curva | Duración | Idea | Uso |
|---|---|---|---|---|
| Agua (`--a-agua`) | cubic-bezier(.45,0,.2,1.15) | 520 ms | Fluye con inercia: arranca despacio, se pasa un poco y se asienta. | arrastres, llenados, paso entre pantallas. |
| Pétalo (`--a-petalo`) | cubic-bezier(.16,1,.3,1) | 600 ms | Se abre desde un punto de anclaje: sale con impulso y frena largo, sin rebote. | abrir menús, revelar contenido, celebrar. |
| Resorte (`--a-resorte`) | cubic-bezier(.34,1.56,.64,1) | 380 ms | Golpe rápido que rebota. El rebote baja cuando la pieza es más grande. | botones, interruptores, chips, íconos. |
| Papel (`--a-papel`) | cubic-bezier(.65,0,.35,1) | 420 ms | Pliega, voltea y desliza a velocidad pareja, sin rebote. | tarjetas, boletas, pestañas, formularios. |
| Luz (`--a-luz`) | cubic-bezier(.2,0,0,1) | 220 ms | No tiene masa: aparece con brillo y se apaga. Es la más rápida. | listas densas, acciones repetidas, modo oscuro. |

## Movimientos por grupo (nombre de receta · materia · ms · qué hace)
### Mov A · Contar
Qué pasa cuando una cifra cambia: cantidades del carrito, stock, totales, puntos. Toca el número para sumar uno.
- `tide-rise` Marea que sube · agua · 520 ms · Sube en vertical: el número nuevo empuja al anterior hacia arriba.
- `drip-drop` Gota que cae · agua · 480 ms · Cae desde arriba y se aplasta al tocar la base; el anterior se hunde.
- `ripple-swap` Onda que cambia · agua · 460 ms · El anterior se expande y se disuelve; el nuevo crece desde el centro.
- `pour-fill` Vertido · agua · 560 ms · El nuevo se llena de abajo hacia arriba mientras el anterior se vacía.
- `petal-turn` Pétalo que gira · petalo · 560 ms · Gira sobre su base: el anterior se cierra a la izquierda y el nuevo se abre desde la derecha.
- `bud-open` Capullo · petalo · 500 ms · El anterior se cierra hacia su eje; el nuevo se abre desde el mismo eje.
- `bloom-spin` Floración en espiral · petalo · 640 ms · El nuevo nace pequeño y gira 150° hasta su tamaño.
- `leaf-fall` Hoja que cae · petalo · 720 ms · Baja meciéndose de lado a lado; el nuevo llega desde arriba con el mismo vaivén.
- `spring-punch` Golpe de resorte · resorte · 380 ms · Salta desde abajo y expulsa al anterior por arriba.
- `rubber-stretch` Goma · resorte · 420 ms · El anterior se estira y se va; el nuevo llega aplastado y recupera su forma.
- `side-bump` Empujón lateral · resorte · 360 ms · Horizontal: el nuevo entra inclinado por la derecha y saca al anterior.
- `jelly-wobble` Gelatina · resorte · 520 ms · No se desplaza: cambia en el sitio y tiembla tres veces.
- `split-flap` Tablero de aeropuerto · papel · 220 ms · Se abate hacia atrás por su eje horizontal y el nuevo cae desde arriba.
- `page-turn` Hoja que pasa · papel · 240 ms · Gira sobre su borde izquierdo como una página.
- `fold-tuck` Pliegue · papel · 400 ms · El anterior se pliega hacia arriba; el nuevo se despliega desde abajo.
- `ticket-step` Paso de impresora · papel · 360 ms · Sube en cuatro saltos, como papel que avanza.
- `glow-swap` Cambio de brillo · luz · 320 ms · No se mueve: el anterior se enciende y se apaga; el nuevo sale del resplandor.
- `spark-snap` Chispazo · luz · 180 ms · Cambio inmediato: el nuevo llega 1.35× y brillante, y se asienta.
- `scan-reveal` Barrido de luz · luz · 340 ms · Una línea barre de izquierda a derecha y deja el número nuevo.
- `focus-pull` Enfoque · luz · 380 ms · El anterior se acerca y se desenfoca; el nuevo llega desde lejos y se enfoca.
### Mov B · Reaccionar
Respuesta con emoción a un toque: favoritos, guardar, calificar, seguir. Toca el corazón.
- `wave-fill` Se llena · agua · 600 ms · El color sube por dentro del ícono mientras se balancea.
- `coin-flip` Moneda · papel · 620 ms · Salta 18 px mientras da una vuelta completa; cambia de cara a la mitad.
- `halo-glow` Halo · luz · 420 ms · Un resplandor crece detrás del botón y se apaga.
### Mov C · Apilar
Cómo la tarjeta del frente cede su lugar a la siguiente: promociones, destacados, avisos. Toca la pila.
- `float-under` Se hunde y vuelve · agua · 760 ms · La tarjeta baja, se desenfoca y reaparece detrás desde arriba.
- `stream-slide` Corriente · agua · 700 ms · Sale en arco hacia la derecha inclinándose y regresa por detrás.
- `whirl-drain` Remolino · agua · 800 ms · Gira y se encoge hacia el centro; renace detrás girando al revés.
- `buoy-bob` Boyas · agua · 720 ms · La primera sube y pasa atrás; las demás avanzan balanceándose.
- `petal-peel` Pétalo que se desprende · petalo · 720 ms · Se despega girando sobre su esquina inferior izquierda.
- `bud-close` Capullo que cierra · petalo · 640 ms · Se cierra girando sobre su eje vertical y se abre detrás.
- `wind-lift` La lleva el viento · petalo · 900 ms · Sube en diagonal girando 16° y desciende detrás.
- `spring-toss` Lanzamiento · resorte · 620 ms · Sale disparada 96 px hacia arriba y cae detrás con rebote.
- `shuffle-snap` Barajar · resorte · 380 ms · Sale a la izquierda y vuelve por debajo en un solo gesto.
- `bounce-drop` Caída con rebote · resorte · 640 ms · Cae fuera por abajo y aterriza detrás desde arriba, rebotando.
- `domino-push` Empuje · resorte · 560 ms · Las de atrás empujan primero; la del frente sale después hacia arriba.
- `flip-under` Voltear hacia atrás · papel · 640 ms · Se abate sobre su borde superior y pasa al fondo.
- `page-back` Página · papel · 680 ms · Gira sobre su borde izquierdo como hoja de cuaderno.
- `deal-out` Repartir · papel · 600 ms · Sale a la derecha girando 16° y regresa por debajo.
- `fold-away` Plegar · papel · 560 ms · Se pliega hacia su borde superior y se despliega detrás.
- `fade-through` Fundido · luz · 300 ms · Crece un poco y se desvanece; aparece detrás.
- `blur-depth` Profundidad · luz · 420 ms · Viene hacia ti, se desenfoca y desaparece; reaparece al fondo.
- `shine-next` Brillo en la siguiente · luz · 340 ms · La primera sube y se apaga; la que queda al frente destella.
- `ghost-trail` Estela · luz · 520 ms · Sube 90 px dejando tres copias tenues detrás.
### Mov D · Estirar
Arrastres con peso. Aquí la velocidad la pones tú; lo que cambia es la rigidez y el freno con que el relleno te sigue. Arrastra cada barra o pulsa ↻.
### Mov E · Completar
El momento en que algo termina bien: guardar, pagar, enviar, registrar. Toca el botón.
- `fill-rise` Sube el nivel · agua · 620 ms · El verde sube desde abajo y el ✓ aflora flotando.
- `drop-merge` Gota que se funde · agua · 560 ms · El color crece en círculo desde el centro y el botón se achata.
- `wave-wash` Ola que barre · agua · 600 ms · Una ola inclinada cruza de izquierda a derecha; el ✓ llega con ella.
- `petal-open` Se abre desde el centro · petalo · 600 ms · El verde se abre del centro hacia los lados y luego se dibuja el ✓.
- `sprout-up` Brote · petalo · 640 ms · El ✓ crece desde la base como un tallo.
- `pill-snap` Píldora · resorte · 520 ms · El botón se encoge a un punto y se expande con el ✓.
- `bounce-in` Rebote · resorte · 520 ms · El ✓ cae desde arriba y rebota tres veces.
- `thumb-press` Pulgar · resorte · 260 ms · El botón se hunde a 0.92 y vuelve; aparece el ✓.
- `flip-done` Voltear · papel · 520 ms · El botón gira sobre su eje horizontal y su reverso muestra el ✓.
- `tear-off` Arrancar · papel · 480 ms · El texto sale a la derecha como un talón y entra el verde.
- `fold-seal` Lacre · papel · 460 ms · El verde baja desde arriba y el ✓ se estampa inclinado.
- `check-stroke` Trazo · papel · 480 ms · El verde entra desde la izquierda y el ✓ se dibuja a mano.
- `shine-pass` Brillo que pasa · luz · 520 ms · Una franja de luz cruza el botón ya verde.
- `glow-pulse` Pulso de luz · luz · 480 ms · Un resplandor verde sale del botón y el ✓ se enfoca.
- `fade-calm` Fundido · luz · 200 ms · Solo cambia de color y aparece el ✓.
### Mov F · Elegir
Cómo la selección pasa de una opción a otra: pestañas, filtros, periodos, la barra inferior. Toca las opciones.
- `stream-pill` Píldora que fluye · agua · 480 ms · La píldora se estira hasta abarcar ambas opciones y se recoge en la nueva.
- `drop-hop` Salto de gota · agua · 520 ms · Se encoge, salta en arco de 16 px y cae aplastándose.
- `tide-fill` Marea · agua · 480 ms · La anterior se vacía hacia abajo y la nueva se llena desde abajo.
- `petal-unfold` Pétalo que se abre · petalo · 520 ms · La anterior se cierra hacia su centro; la nueva se abre con un giro leve.
- `bloom-grow` Brota · petalo · 560 ms · La nueva nace desde un punto girando 30°; el texto crece con ella.
- `sprout-mark` Brote desde la base · petalo · 500 ms · La anterior se recoge hacia abajo; la nueva crece desde su base.
- `spring-slide` Deslizar con resorte · resorte · 420 ms · Viaja en línea recta y se pasa un 12 % antes de asentarse.
- `magnet-snap` Imán · resorte · 380 ms · Retrocede un poco, sale disparada y encaja; el texto da un golpe.
- `squash-jump` Salto elástico · resorte · 520 ms · Se aplasta, salta 24 px estirándose y aterriza achatada.
- `elastic-pull` Liga · resorte · 560 ms · Se estira hasta la nueva, suelta la anterior y tiembla al llegar.
- `flip-tab` Lengüeta · papel · 440 ms · La nueva baja girando desde su borde superior; la anterior se levanta.
- `slide-under` Deslizar plano · papel · 280 ms · Viaja recta, sin exceso.
- `sticker-press` Pegatina · papel · 340 ms · La nueva se pega desde 1.3×; la anterior se despega girando.
- `spot-move` Foco · luz · 360 ms · Se desenfoca a mitad de camino y se enfoca al llegar.
- `flash-pick` Destello · luz · 180 ms · Aparece en la nueva al instante, con un brillo.
- `glow-trail` Estela · luz · 420 ms · Se estira tenue entre ambas y se solidifica en la nueva.
- `fade-cross` Fundido · luz · 200 ms · Una se apaga y la otra se enciende.
### Mov G · Transformar
Una pieza cambia de forma hasta ser otra, sin cortes: botón a diálogo, a barra, a buscador. Toca para abrir y otra vez para cerrar.
### Mov H · Orbitar
Opciones o datos que salen de un nodo central y lo rodean. Toca el centro para abrir y cerrar.
### Mov I · Atraer
Las piezas reaccionan al dedo antes de que las toques. Pasa el puntero o desliza el dedo por el escenario; ↻ lo simula.
### Mov J · Profundidad
Planos que se mueven a distinta velocidad según su profundidad. Mueve el puntero o el dedo por el escenario; en las de desplazamiento, de arriba hacia abajo. ↻ lo simula.
### Mov K · Inercia
Física de resortes: aquí no hay tiempos, hay tensión y fricción. Arrastra y suelta, o lanza; ↻ da un impulso.
### Mov L · Plegar
Origami espacial: las piezas se desdoblan en 3D y muestran caras que estaban ocultas, sin cambiar de pantalla. Toca para desplegar y otra vez para plegar.
- `envelope-open` Sobre · petalo · 620 ms · La solapa se levanta hacia atrás y la tarjeta sube desde dentro.
- `cube-turn` Cara oculta · agua · 680 ms · La tarjeta es la cara de un cubo: gira un cuarto de vuelta y muestra la cara lateral.
### Mov M · Resonar
Onda de resonancia: lo que tocas emite una onda que viaja por la pantalla y cada vecino responde según su distancia. Toca cualquier punto de la cuadrícula.
### Mov N · Viscoso
Tensión superficial: las piezas son de gel. Arrastra una fuera del grupo y verás el hilo que se estira hasta romperse; ↻ lo hace por ti.
### Mov O · Holograma
Desfase óptico: las capas flotan a distintas alturas dentro de una caja de cristal y se separan al inclinar. Aquí la inclinación sigue al puntero o al dedo; en la app puede seguir al giroscopio. ↻ lo…
### Mov P · Letras
El texto también se mueve: títulos, cifras y palabras que cambian. Sirve igual en apps y en páginas web. Toca cada texto.
### Mov Q · Cortinas
Formas de pasar de una pantalla o sección a otra, en apps y en webs. Toca la mini pantalla para ir al detalle y otra vez para volver.
### Mov R · Señalar
Lo que pasa al poner el puntero o el dedo sobre una opción, antes de elegirla. Pensado para webs y pantallas grandes; en celular se activa al tocar.
- `ink-point` Tinta desde el punto · agua · 550 ms · El botón se llena desde el punto exacto por donde entra el puntero.
- `liquid-underline` Subrayado que fluye · agua · 500 ms · El subrayado entra por la izquierda y, al salir, se va por la derecha.
- `petal-corners` Esquinas de pétalo · petalo · 600 ms · Dos esquinas opuestas se redondean, las otras se afilan, y la tarjeta gira 2° y crece.
- `border-bloom` Borde que se dibuja · petalo · 800 ms · Un trazo recorre el contorno hasta cerrar el botón.
- `roll-label` Etiqueta que rueda · resorte · 450 ms · El texto sube y lo reemplaza un segundo mensaje que venía debajo.
- `arrow-shoot` Flecha que sale disparada · resorte · 500 ms · La flecha sale por la derecha y vuelve a entrar por la izquierda.
- `press-stamp` Tarjeta que se despega · papel · 120 ms · La tarjeta sube 3 px en diagonal y deja una sombra sólida; al presionar, vuelve a pegarse.
- `fold-corner` Esquina doblada · papel · 300 ms · La esquina superior derecha se dobla 26 px.
- `spot-border` Borde con linterna · luz · 250 ms · El borde se ilumina solo cerca del puntero y la luz lo sigue.
- `shine-text` Brillo en el texto · luz · 900 ms · Un destello cruza las letras de derecha a izquierda.
### Mov S · Desplazar
Movimiento atado al desplazamiento de una página web: lo que ocurre mientras bajas. Desliza dentro de cada escenario (rueda del ratón o dedo), o tócalo para que baje y suba solo.
### Mov T · Bloques web
Piezas completas que usan las páginas modernas, hechas aquí desde cero con tus materias. Pasa el puntero y toca cada una.
- `border-beam` Haz en el borde · luz · 3000 ms · Un haz de luz recorre el borde de la tarjeta sin parar.
- `data-beam` Haz de datos · luz · 1600 ms · Un pulso de luz viaja por la curva que une dos nodos, una y otra vez.
- `shimmer-button` Botón con destello · luz · 2200 ms · Un destello cruza el botón cada 2.2 s; con el puntero encima, crece un 4 %.
- `aurora-backdrop` Fondo de aurora · agua · 8000 ms · Tres manchas de color desenfocadas derivan lentamente detrás del título; al tocar, cambian de tono.

## Ajustes recomendados a lo que ya existía (tema · dónde · hoy · propuesta)
- Tres tablas de tiempos (Los cuatro): Una sola tabla para todos: v-toque, v-rapida, v-base, v-amplia y v-escena.
- Nivel Sutil (Catálogo de Motion): Quitar Sutil y hacer que los cuatro lean el mismo nivel: Estándar o Expresivo.
- Un solo resorte (Los cuatro): Rebote según masa: 12 % en piezas pequeñas, 5 % en tarjetas, 2 % en hojas y pantallas.
- sheet-up · drag-dismiss (Catálogo): Abre en 460 ms con rebote del 2 %; cierra en 300 ms con a-salida, sin rebote.
- task-complete-sink (Patrón E): 560 ms con a-agua; se atenúa a mitad de recorrido.
- fab-fill-reveal (Patrón E): Abre en 560 ms; cierra en 360 ms.
- button-enable (G1): Habilitarlo a los 500 ms; el texto puede seguir apareciendo.
- logo-draw (G1): Máximo 1600 ms y permitir tocar para avanzar.
- screen-blur-dissolve (G1 a G4): 6 px y 420 ms: se ve igual y pesa menos en celulares modestos.
- shake-error (Los cuatro): Una sola: 380 ms con sacudida que decae (10, 8, 6, 3 px), la de Movimientos.
- count-up · odometer-roll (Catálogo, Flujo, Mov A): odometer-roll cuando el usuario cambia la cifra; count-up solo al cargar, máximo 900 ms.
- press-scale (Los cuatro): Tres según tamaño: 0.97 botones anchos, 0.95 medianos, 0.90 íconos.
- stagger-in y cascadas (Los cuatro): Dos: 40 ms en listas y 70 ms en cascadas, con tope total de 400 ms.
- Efecto al ingresar (F1 a F7): La carga dura lo que tarde el servidor; confirmación de 400 ms; efecto de 900 ms como máximo.
- toast-fan (Mov C): Abrir solo con toque en celular; el puntero queda para computadora.
- carousel-3d · slosh-slider (Mov C y Mov D): Detener el vaivén y la inercia cuando el sistema lo pide.
- Nombres que se cruzan (Los cuatro): Escribir siempre Mov F-07, con guion y dos cifras, y dejar un solo nombre por efecto repetido.
- indicator-slide · label-slide (Catálogo): Mantener. Para darle más carácter, la píldora puede viajar con Mov F-07 o Mov F-15.

## Librerías abiertas de referencia
- GSAP (github.com/greensock/GSAP): Líneas de tiempo, ScrollTrigger, Flip y Draggable. Hoy es gratuita, también para uso comercial. Grupos: Mov S, G, K
- Motion (github.com/motiondivision/motion): La antigua Framer Motion: animación declarativa, gestos, resortes y diseño compartido. Licencia MIT; React, J… Grupos: Mov F, G, K
- Anime.js (github.com/juliangarnier/anime): Motor ligero con escalonados y líneas de tiempo. Grupos: Mov M, P
- Lenis (github.com/darkroomengineering/lenis): Desplazamiento suave que envuelve el scroll nativo del navegador. Grupos: Mov S, J
- AOS (github.com/michalsnik/aos): Revelar elementos al desplazar con solo un atributo en el HTML. Grupos: Mov S-01
- React Bits (github.com/DavidHDev/react-bits): Más de cien componentes animados: texto, fondos, tarjetas. Grupos: Mov P, T
- Magic UI (github.com/magicuidesign/magicui): Bloques animados para portadas: cintas, haces, bordes, cuadrículas. Grupos: Mov T
- AutoAnimate (github.com/formkit/auto-animate): Una línea de código anima altas, bajas y reordenamientos. Grupos: Mov T-08, C
- Vaul (github.com/emilkowalski/vaul): Cajón inferior con arrastre y fondo que retrocede. Grupos: Mov T-07, K-04
- Sonner (github.com/emilkowalski/sonner): Avisos apilados que se expanden. Grupos: toast-fan
- cmdk (github.com/pacocoursey/cmdk): Paleta de comandos rápida y accesible. Grupos: Mov T-10
- Radix Primitives (github.com/radix-ui/primitives): Componentes accesibles sin estilo que exponen su estado como atributo. Grupos: Estructura, Mov T-09
- shadcn/ui (github.com/shadcn-ui/ui): Componentes que se copian al proyecto en vez de instalarse. Grupos: Estructura
- Material Web (github.com/material-components/material-web): Material 3: duraciones y curvas como variables con nombre. Grupos: Velocidad y ritmo
- Carbon (github.com/carbon-design-system/carbon): Dos modos de movimiento: productivo y expresivo. Grupos: Selector de nivel
- Open Props (github.com/argyleink/open-props): Curvas y animaciones listas como variables CSS. Grupos: Estructura
- Animate.css (github.com/animate-css/animate.css): Entradas y salidas como clases CSS. Grupos: Nomenclatura
- Embla Carousel (github.com/davidjerleke/embla-carousel): Carrusel con inercia y encaje. Grupos: Mov K-08
- Barba.js (github.com/barbajs/barba): Transiciones entre páginas de un sitio web. Grupos: Mov Q
- Lottie (github.com/airbnb/lottie-web): Reproduce animaciones exportadas de After Effects. Grupos: Complemento
