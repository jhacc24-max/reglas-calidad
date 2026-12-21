# Catálogo Maestro de Patrones de Pantalla (índice)

Código: SEC-xx (sector) · MOD-A/B/C (modelo) · SCR-01..10 (pantalla). Fases: SCR-01 a 03 ingreso, 04 a 06 núcleo, 07 a 08 acción crítica, 09 a 10 configuración y cierre.
Detalle completo de un código (componentes, estados, transición, microinteracciones, librería): buscarlo en `datos.json` (pantallas) o `navegacion.json` (menú del modelo), por ejemplo `grep -o '"id":"SEC-01-MOD-A-SCR-04"[^}]*' datos.json`. Vista para F: `catalogo.html`.

## SEC-01 · Comercio, Retail y Alimentación
### SEC-01-MOD-A · Compra Exprés (Minimalista / Rápido; App nativa Android (APK))
- Idea: Compra con el pulgar: lo que haces va abajo, la parte alta solo informa y el menú brota bajo el dedo.
- Menú: Dial de pulgar: No hay barra: al mantener el pulgar en cualquier punto del borde inferior se abre un abanico de destinos justo bajo el dedo. Se desliza hasta el destino y se s…
- Pantallas: SCR-01 Cuenta regresiva del último pedido · SCR-02 Cerradura de pulgar con marcador giratorio · SCR-03 Planta tu pin en la puerta de tu casa · SCR-04 Pila de recompra con cifra de ahorro · SCR-05 Regla de pasillos bajo aguja fija · SCR-06 Producto con sustitutos en órbita · SCR-07 Canasta con balanza y pago de mantener · SCR-08 Seguimiento del pago y reparto en vivo · SCR-09 Cuenta con dial de bloqueo y tarjeta viva · SCR-10 Salida con deslizador y baja de mantener
### SEC-01-MOD-B · Supermercado Omnicanal (Corporativo / Denso en datos; Aplicación web responsive + PWA)
- Idea: Un supermercado que se lee como un ticket continuo: navegar, comparar y pagar son renglones del mismo rollo.
- Menú: Ticket continuo: El menú es un rollo de ticket en el borde derecho. Cada sección es un renglón impreso y el total del carrito se imprime en vivo al pie. Tirar del rollo lo alar…
- Pantallas: SCR-01 Rollo en blanco: elige tu tienda y entrega · SCR-02 Acceso por correo, Google o cuenta empresa · SCR-03 Perfil de compra en tres columnas · SCR-04 Portada con total de ahorro y reposición · SCR-05 Catálogo como tira con regla de precio · SCR-06 Ficha con medidor nutricional y tabla impresa · SCR-07 Caja en tira: ticket, franja y firma de mantener · SCR-08 Comprobante impreso y errores de pago · SCR-09 Mi cuenta: pedidos, facturas y seguridad en renglones · SCR-10 Cierre y baja con exportación de datos
### SEC-01-MOD-C · Pedido Conversacional con Recompensas (Conversacional / Gamificado; App nativa Android (APK, React Native))
- Idea: Pide conversando: la caja de mensaje es el menú, cada paso se estampa y todo lo nuevo nace junto a ella.
- Menú: Menú que se escribe: No existe menú visible: la caja de mensaje es la navegación. Al tocarla vacía o escribir una barra, los destinos salen de la caja como sellos apilados.
- Pantallas: SCR-01 Pasaporte de sellos que se abre de abajo · SCR-02 Código que llega como mensaje de la mascota · SCR-03 Charla de gustos y primera tarjeta de sellos · SCR-04 Hoy: menú del día, racha y medidor de nivel · SCR-05 Carta pedida como conversación con selector · SCR-06 Plato y su tarjeta de sellos en lienzo · SCR-07 Mi pedido: cuenta dictada y confirmación deslizante · SCR-08 Pedido en camino: cocina, sello y fallos · SCR-09 Yo: insignias en órbita y seguridad · SCR-10 Despedida de la mascota y baja de mantener

## SEC-02 · SaaS B2B, Productividad y CRM
### SEC-02-MOD-A · Workspace Veloz (Minimalista / Rápido; Aplicación web (SPA de escritorio + PWA))
- Idea: Gestor de incidencias de un solo foco: una cosa a la vez y todo lo demás a una dirección de distancia del cursor.
- Menú: Paleta en órbita: Sin barra lateral ni cabecera. Al mantener Espacio, los destinos aparecen en anillo alrededor del cursor; se elige moviendo el ratón en esa dirección, sin clic.
- Pantallas: SCR-01 Un punto que respira y se abre en anillo · SCR-02 Correo al centro, método de acceso en órbita · SCR-03 Espacio en tres columnas que se van sumando · SCR-04 Una sola incidencia a la vez · SCR-05 Incidencias bajo una aguja de tiempo · SCR-06 Incidencia rodeada de sus propiedades · SCR-07 Crear escribiendo una frase · SCR-08 Creación optimista con marcha atrás · SCR-09 Cuenta con medidor de protección · SCR-10 Salir y borrar, por mantener la tecla
### SEC-02-MOD-B · CRM Corporativo (Corporativo / Denso en datos; Aplicación web de escritorio)
- Idea: CRM de ventas en columnas que conviven: varias secciones abiertas a la vez, como archivadores en un estante.
- Menú: Lomos de archivador: Las secciones son lomos verticales pegados al borde izquierdo, como archivadores en un estante. Cada lomo muestra su conteo en vivo y se saca como cajón sin pe…
- Pantallas: SCR-01 Estante de lomos con el pulso del servicio · SCR-02 Dos cajones: identidad y segundo factor · SCR-03 Etapas del pipeline como tiras que se dibujan · SCR-04 Embudo en tiras proporcionales · SCR-05 Negocios: tabla y tablero lado a lado · SCR-06 Ficha de negocio con auditoría al margen · SCR-07 Importar cuentas en tres cajones · SCR-08 Importación en tres columnas de resultado · SCR-09 Seguridad con mapa de accesos · SCR-10 Cerrar todo y dar de baja la organización
### SEC-02-MOD-C · Asistente de Equipo Conversacional (Conversacional / Gamificado; App nativa Android (APK, React Native))
- Idea: Tareas y equipo como una baraja de cartas: cada pantalla es una carta, con rachas, karma y una mascota que celebra.
- Menú: Baraja de trabajo: Los destinos son cartas en una baraja al pie. Deslizar hacia arriba la abre en abanico; se elige una carta y esta se voltea para convertirse en la pantalla.
- Pantallas: SCR-01 La mascota baraja las cartas del día · SCR-02 Entrada por escalera de mensajes · SCR-03 Elige tu carta: meta diaria y tono · SCR-04 Hoy: racha encendida y pila de tareas · SCR-05 Tareas en escalera por fecha, con comandos · SCR-06 Hilo: la tarea y su conversación en capas · SCR-07 Crear equipo: cartas de rol y deslizar para invitar · SCR-08 Reparto de cartas: éxito, karma y fallos · SCR-09 Yo: vitrina de cartas y seguridad del dispositivo · SCR-10 Despedida: la mascota guarda la baraja

## SEC-03 · Salud, Telemedicina y Bienestar
### SEC-03-MOD-A · Cita Médica Rápida (Minimalista / Rápido; App nativa Android (APK))
- Idea: Una sola acción por pantalla sobre un hilo de pulso: reservas, esperas y entras a tu videoconsulta sin ruido.
- Menú: Línea de pulso: El menú es una línea continua al pie. Cada destino es un latido: al arrastrar el punto por la línea, el pico del destino se eleva y muestra su nombre.
- Pantallas: SCR-01 Trazo de pulso que firma la bienvenida · SCR-02 Código SMS dictado sobre el hilo · SCR-03 Primera cita en tres latidos · SCR-04 Tu próximo paso en cifra gigante · SCR-05 Médicos libres a esta hora · SCR-06 Sala de espera con pulso del médico · SCR-07 Reloj de horario con deslizar para reservar · SCR-08 Resultado de la reserva con pulso sereno · SCR-09 Perfil con llaves de acceso en el hilo · SCR-10 Despedida del hilo y baja con mantener
### SEC-03-MOD-B · Portal Clínico del Paciente (Corporativo / Denso en datos; Aplicación web responsive)
- Idea: Tu historia clínica alineada a una regla común: cada columna es una magnitud medible, legible y accesible AA.
- Menú: Regla clínica: El borde izquierdo es una regla graduada con la vida clínica del paciente. Las secciones son marcas; bajo el puntero la escala se amplía como lupa.
- Pantallas: SCR-01 Portada con escala de la vida clínica · SCR-02 Segundo factor medido en la regla · SCR-03 Vinculación de centros sobre la regla · SCR-04 Resumen alineado a la línea del tiempo · SCR-05 Resultados en columnas medibles · SCR-06 Estudio con medidor de rango y nota médica · SCR-07 Renovación y pago medidos paso a paso · SCR-08 Estado de solicitud con registro de intentos · SCR-09 Accesos delegados y quién consultó, en la regla · SCR-10 Salida segura y baja con línea de qué se conserva
### SEC-03-MOD-C · Compañero de Bienestar (Conversacional / Gamificado; App nativa Android (APK, Flutter))
- Idea: Todo gira alrededor de un centro que respira: hábitos, pausas y registros en anillos, con un acompañante que te escucha.
- Menú: Anillos de respiración: Un círculo que respira al centro inferior. Al mantenerlo pulsado se abren anillos concéntricos; cada anillo es un destino y se elige soltando sobre él.
- Pantallas: SCR-01 Compañero despertando en el centro · SCR-02 Entrar con Google o correo mágico, sin prisa · SCR-03 Conversación en órbita para elegir hábitos · SCR-04 Hoy en anillos alrededor del compañero · SCR-05 Pila de prácticas para elegir al tacto · SCR-06 Sesión de respiración con círculo único · SCR-07 Plan del día y registro en anillos concéntricos · SCR-08 Registro guardado con resumen sereno · SCR-09 Yo en órbita: permisos y recordatorios · SCR-10 Despedida amable y baja con exhalación

## SEC-04 · Educación y E-Learning
### SEC-04-MOD-A · Microlecciones (Minimalista / Rápido; Aplicación web responsive + PWA (móvil primero))
- Idea: Lecciones de 5 minutos que se leen en escalones, con cintas de marcapáginas como único índice y sin distracciones.
- Menú: Marcapáginas: Cintas de tela cuelgan del borde superior, una por sección. Se tira de una cinta hacia abajo y la página se abre por ahí.
- Pantallas: SCR-01 Cinta que cae y abre el libro · SCR-02 Palabra secreta por enlace mágico · SCR-03 Primer escalón: gira tu ritmo · SCR-04 Hoy: una idea por peldaño · SCR-05 Biblioteca por regla de duración · SCR-06 Lección leída en voz alta · SCR-07 Repaso con pila de ideas · SCR-08 Sello de repaso y sincronización · SCR-09 Perfil con ritmo y descargas · SCR-10 Soltar la cinta: salida y baja
### SEC-04-MOD-B · Campus Virtual LMS (Corporativo / Denso en datos; Aplicación web de escritorio responsive)
- Idea: Un campus donde el horario de la semana es el menú: se navega por cuándo ocurre cada curso, entrega y nota.
- Menú: Horario como menú: La navegación es el horario de la semana en miniatura. La celda de ahora es el inicio; cursos, entregas y notas se abren desde el día y la hora en que ocurren.
- Pantallas: SCR-01 Primera celda de la semana · SCR-02 Acceso por franja y SSO · SCR-03 Arma tu semana sobre el lienzo · SCR-04 Ahora: lo que vence primero manda · SCR-05 Cursos por día y hora · SCR-06 Curso en tablero semanal · SCR-07 Entrega y firma de la tarea · SCR-08 Acuse de entrega con reintentos · SCR-09 Cuenta, facturación y seguridad · SCR-10 Cierre de periodo y baja académica
### SEC-04-MOD-C · Aprendizaje Gamificado (Conversacional / Gamificado; App nativa Android (APK, React Native))
- Idea: Un cielo de estrellas por recorrer: una mascota tutora viaja entre constelaciones de lecciones, vidas, rachas y ligas.
- Menú: Constelación: Al pellizcar hacia afuera la pantalla se aleja y aparece un cielo: cada destino es una estrella unida por líneas. La mascota viaja a la estrella tocada.
- Pantallas: SCR-01 La mascota aterriza en tu cielo · SCR-02 Dile tu nombre a la mascota · SCR-03 Elige tu constelación de partida · SCR-04 Camino de estrellas con racha · SCR-05 Unidades como cúmulos · SCR-06 Liga: escalera de la semana · SCR-07 Partida con rueda de respuestas · SCR-08 Estrella encendida o apagada · SCR-09 Yo: mi cielo y mi cuenta · SCR-10 La mascota se despide

## SEC-05 · Logística, Delivery y Movilidad
### SEC-05-MOD-A · Viaje en un Toque (Minimalista / Rápido; App nativa Android (APK))
- Idea: Un mapa fijo y una hoja de tres alturas: arrastras para pasar de pedir el viaje a revisar, pagar y gestionar tu cuenta.
- Menú: Hoja de tres alturas: No hay menú: la altura de la hoja inferior es la navegación. Baja muestra el viaje, media la actividad, alta los pagos y completa la cuenta.
- Pantallas: SCR-01 Mapa que se desdobla al abrir la app · SCR-02 Código que cae como chinches sobre el mapa · SCR-03 Tres anclas: coloca Casa, Trabajo y pago en el mapa · SCR-04 Hoja baja: el viaje a un toque · SCR-05 Actividad: regla de días bajo una aguja fija · SCR-06 Placa de abordaje con código del conductor · SCR-07 Rueda de categorías y deslizar para pagar · SCR-08 Cobro con tres desenlaces sobre la hoja · SCR-09 Cuenta como llavero sobre el mapa · SCR-10 Hoja que se hunde al salir de la cuenta
### SEC-05-MOD-B · Torre de Control de Flota (Corporativo / Denso en datos; Aplicación web de escritorio)
- Idea: Una consola de despacho donde un radar decide qué mirar: los paneles crecen según la urgencia de la flota.
- Menú: Radar de operación: Un radar en la esquina con barrido constante. Las secciones son ecos: cuanto más urgente, más cerca del centro. Se entra por lo que arde, no por un índice.
- Pantallas: SCR-01 Barrido de diagnóstico de servicios · SCR-02 Tres compuertas de acceso en tiras · SCR-03 Despliegue inicial del depósito sobre lienzo · SCR-04 Torre: paneles que crecen con la urgencia · SCR-05 Cola de órdenes en tiras por ventana horaria · SCR-06 Ficha de ruta con huella de excepciones · SCR-07 Despacho en cuatro estaciones con pila de órdenes · SCR-08 Eco de despacho: enviando, confirmado y rechazado · SCR-09 Accesos: operadores en órbita · SCR-10 Apagado ordenado de la consola
### SEC-05-MOD-C · Repartidor con Misiones (Conversacional / Gamificado; App nativa Android (APK, React Native))
- Idea: Un tablero de moto en tu pantalla: giras la aguja para ir de turno a ofertas, misiones y entrega, con bloques enormes.
- Menú: Tablero de moto: Un medidor semicircular al pie, pensado para guantes. La aguja apunta al destino; se gira con un arrastre amplio y confirma sola al quedarse quieta.
- Pantallas: SCR-01 Arranque de moto con aguja en zona caliente · SCR-02 Teclado de guantes y casco de verificación · SCR-03 Charla de bienvenida con ruleta de zona · SCR-04 Turno: ganancia gigante y botón de mantener · SCR-05 Ofertas como burbujas del tamaño de su pago · SCR-06 Misión abierta: chat, ruta y premio · SCR-07 Entrega en tres marchas con deslizador · SCR-08 Entrega registrada con propina y confeti · SCR-09 Yo: velocímetro de nivel y seguros del casco · SCR-10 Despedida de la moto y baja con ganancias por retirar

## SEC-06 · Redes Sociales, Comunidad y Contenido
### SEC-06-MOD-A · Feed Vertical Inmersivo (Minimalista / Rápido; App nativa Android (APK))
- Idea: El video es la pantalla y el marco es el menú: arrastra desde un borde y la sección se despega como una piel.
- Menú: Bordes vivos: Ningún control visible. Los cuatro bordes de la pantalla son los destinos: arrastrar desde un borde trae su sección como una piel que se despega.
- Pantallas: SCR-01 Clip Fantasma que se Enfoca · SCR-02 Código en el Pulgar · SCR-03 Tres Gustos y un Feed Vacío · SCR-04 Clip Único con Marco de Bordes · SCR-05 Buzón de Pila Girada · SCR-06 Clip Abierto en el Lienzo · SCR-07 Mantén para Grabar, Suelta para Editar · SCR-08 Subida que Se Funde con el Feed · SCR-09 Perfil Propio con Medidor de Privacidad · SCR-10 Soltar el Último Clip
### SEC-06-MOD-B · Comunidad y Foros con Moderación (Corporativo / Denso en datos; Aplicación web responsive)
- Idea: Un hilo vivo recorre la comunidad: cada nudo es una sección y la profundidad de las respuestas es la jerarquía.
- Menú: Hilo conductor: Un hilo recorre el borde izquierdo de arriba abajo. Cada nudo es una sección y una cuenta marca dónde estás; el hilo se tensa hacia donde hay actividad nueva.
- Pantallas: SCR-01 Portada que Cuelga del Hilo · SCR-02 Verificación en Dos Columnas · SCR-03 Construir la Comunidad Nudo a Nudo · SCR-04 Termómetro de la Comunidad · SCR-05 Hilos por Línea de Tiempo · SCR-06 Hilo en Peldaños de Respuesta · SCR-07 Redactar con Rueda de Categorías · SCR-08 Cola de Publicación y Revisión · SCR-09 Cuenta con Reputación Gigante · SCR-10 Cortar el Hilo: Salir o Anonimizar
### SEC-06-MOD-C · Mensajería de Comunidades (Conversacional / Gamificado; App nativa Android (APK, React Native))
- Idea: Burbujas con peso: lo que importa crece y flota, lo que no se hunde; chats, canales, rachas y niveles en un mosaico vivo.
- Menú: Burbujas con peso: Los destinos son burbujas que flotan con física. Crecen con lo no leído y se hunden cuando no hay novedades. Agitar el teléfono las reagrupa.
- Pantallas: SCR-01 La Mascota Sopla Burbujas · SCR-02 Contactos que Caen en la Pila · SCR-03 Tu Primera Isla de Burbujas · SCR-04 Bahía de Chats con Peso · SCR-05 Comunidades en Pila de Descubrimiento · SCR-06 Canal con Mensajes que Flotan · SCR-07 Soplar una Comunidad Nueva · SCR-08 Logro: la Burbuja Revienta en Confeti · SCR-09 Yo: Medidor de Nivel y Vitrina · SCR-10 Despedida de la Mascota

## SEC-07 · Turismo, Reservas y Hospitalidad
### SEC-07-MOD-A · Reserva de Última Hora (Minimalista / Rápido; Aplicación web responsive + PWA (móvil primero))
- Idea: Reserva para hoy o mañana arrastrando un sol: la hora es el menú, la decisión y el hilo de toda la app.
- Menú: Horizonte: Una línea de horizonte con un sol. Arrastrar el sol por su arco cambia de sección y de momento: esta noche, mañana, tus reservas, tu cuenta.
- Pantallas: SCR-01 Cielo a la hora de tu reloj · SCR-02 Seis lunas para entrar · SCR-03 Tres atardeceres para conocerte · SCR-04 Esta noche en el horizonte · SCR-05 Opciones por franja de llegada · SCR-06 La habitación del atardecer al alba · SCR-07 Cerrar la persiana para reservar · SCR-08 Amanece la reserva o se recupera · SCR-09 Tu noche, tus dispositivos · SCR-10 Atardecer de la sesión
### SEC-07-MOD-B · Metabuscador y Gestor de Reservas (Corporativo / Denso en datos; Aplicación web de escritorio responsive)
- Idea: Un viaje se arma como una tarjeta de embarque: cada talón arrancado es un paso de compra y queda como rastro.
- Menú: Tarjeta de embarque: La cabecera es una tarjeta de embarque con talones perforados. Cada talón es una sección; arrancarlo navega y el talón queda como rastro del viaje armado.
- Pantallas: SCR-01 Cartel de salidas del día · SCR-02 Arco de control en tres tramos · SCR-03 Libreta de viajeros en escalera · SCR-04 Salidas y llegadas de la empresa · SCR-05 Tramos de precio y fecha · SCR-06 Tarifa desglosada, tres tramos · SCR-07 Pasajeros: un peldaño por viajero · SCR-08 Emisión en tres vías paralelas · SCR-09 Cuenta, equipo y política de viaje · SCR-10 Último talón: cierre y baja
### SEC-07-MOD-C · Conserje de Viaje Conversacional (Conversacional / Gamificado; App nativa Android (APK, React Native))
- Idea: Un mapa de papel que se despliega: cada pliegue es un destino y el conserje te acompaña a planear, viajar y coleccionar sellos.
- Menú: Mapa plegable: El menú es un mapa de papel doblado en la esquina. Al tocarlo se despliega panel a panel; cada panel es un destino con su vista previa.
- Pantallas: SCR-01 Mapa que sale de la maleta · SCR-02 Huella en el pliegue · SCR-03 Charla en el primer pasaporte · SCR-04 Mapa del viaje próximo · SCR-05 Planes en cascada de mensajes · SCR-06 Itinerario sobre el mapa plegado · SCR-07 Check-in escalón a escalón · SCR-08 Sello, llave y tropiezos · SCR-09 Pasaporte de sellos y seguridad · SCR-10 El conserje dobla el mapa

## SEC-08 · Entretenimiento, Streaming y Gaming
### SEC-08-MOD-A · Streaming Esencial (Minimalista / Rápido; App nativa Android (APK))
- Idea: Un reproductor a pantalla completa y una persiana que baja solo cuando la pides: cada tira es una pieza viva.
- Menú: Persiana: Al tirar hacia abajo desde arriba baja una persiana: cada lama es una sección. Las lamas giran para mostrar una vista previa en movimiento.
- Pantallas: SCR-01 Telón que sube con latido de sonido · SCR-02 Tres lamas de acceso: huella, código y cuenta · SCR-03 Mazo de gustos y reloj de tiempo libre · SCR-04 Pila de tiras vivas desde la base · SCR-05 Búsqueda por ánimo y regla de duración · SCR-06 Título en capas con descarga que se mantiene · SCR-07 Plan elegido con una regla de precio · SCR-08 Pago en tres compases: carga, plan activo y fallo · SCR-09 Perfil con medidor de datos y cerrojos en capas · SCR-10 Cierre con cuenta atrás y baja en tres tiempos
### SEC-08-MOD-B · Tienda y Hub de Gaming (Corporativo / Denso en datos; Aplicación web de escritorio responsive)
- Idea: Una interfaz de consola en el navegador: paneles con profundidad, datos densos y una cruceta que lo navega todo.
- Menú: Cruceta: El menú es una cruceta que aparece al mantener una tecla o el botón del mando. Se navega con un golpe de dirección; cada dirección es siempre la misma sección.
- Pantallas: SCR-01 Arranque de consola con cifra de jugadores · SCR-02 Emparejar cuenta con rueda de plataformas y código · SCR-03 Mesa de plataformas y géneros en lienzo libre · SCR-04 Tienda en columnas de datos con directo ladeado · SCR-05 Catálogo con regla de precio y paneles apilados · SCR-06 Ficha de juego en columnas con avance de logros · SCR-07 Carrito con rueda de cupones y compra mantenida · SCR-08 Compra en tres paneles: espera, recibo y rechazo · SCR-09 Cuenta con registro de sesiones y llave de acceso · SCR-10 Apagado de consola y baja con periodo de espera
### SEC-08-MOD-C · Trivia y Salas en Vivo (Conversacional / Gamificado; App nativa Android (APK, Flutter))
- Idea: Una app que es un cubo: cada cara es una sala, un ranking o un pase, y la partida sigue viva mientras giras.
- Menú: Cubo: La app es un cubo: cada cara es una sección. Se gira con un arrastre horizontal y el cubo conserva lo que pasaba en la cara anterior.
- Pantallas: SCR-01 Mascota que despierta trepando una escalera · SCR-02 Apodo a gritos y código de la sala · SCR-03 Avatar en órbita de temas y primera sala vacía · SCR-04 Sala con cofre diario y salas en cola · SCR-05 Explorar partidas en escalera de rangos · SCR-06 Ranking con podio desordenado y rival a la vista · SCR-07 Pase de temporada en peldaños con compra mantenida · SCR-08 Resultado: confeti, cartas rotas y mascota que cambia de ánimo · SCR-09 Yo: vitrina de insignias y candados · SCR-10 Despedida de la mascota y baja con cuenta atrás
