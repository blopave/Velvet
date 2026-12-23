# Velvet — notas de trabajo

## SITIO OFICIAL (desde el 23 dic 2026) = ex versión "Tacto"
- Home: `src/pages/index.astro`. Proyecto: `src/pages/project/[slug].astro`. 404: `src/pages/404.astro` (terciopelo con 404).
- Comunes: `src/lib/tacto.ts` (terciopelo WebGL con palabra grabada, se peina), `src/lib/proyector.ts` (piezas con pliegue de tela),
  `src/components/Marcas.astro` (logos), `src/components/Cabeza.astro` (título, descripción, Open Graph, datos para Google,
  tipografía Mix 2, Plausible). Datos: `src/data/projects.ts`.
- Ya no existen Layout.astro ni global.css (eran del sitio viejo). El sitio es sólo en castellano (el viejo tenía ES/EN).
- Dev: `npm run dev -- --port 4330`. Comparador mobile + desktop: http://localhost:4330/ver (sólo dev; no se publica).
- Versiones nuevas: `src/versiones/<slug>.astro` → `/v/<slug>` (sólo dev; los archivos que empiezan con _ no se inyectan),
  listadas en `src/herramientas/versiones.ts` (la 1 es siempre la Original = el sitio actual). Importan de src/lib y src/components.
  Al agregar o sacar una versión hay que reiniciar el servidor COMPLETO.
- `sharp` instalado local con `--no-save` (sin él, en dev no se ven las fotos de los proyectos).
- Pendientes con Juan: permiso para mostrar los logos de clientes (y oficiales en alta); créditos reales de cada proyecto
  (los "Por confirmar" no se muestran); el caso de Di María dice "Detalles de métricas — por confirmar con Netflix".

## Historial
## 22 dic 2026
- 2 · Original mejorada (`mejorada.astro` + `_mejorada/` con copia del Layout y del CSS).
- 3 · Moviola (nueva): mesa de montaje — VELVET, visor con cortes secos, tira con todos los proyectos.
- Pendientes detectados en la Original: falta `/videos/reel.mp4` y `/images/reel-poster.jpg` (404); "Ver Reel" no hace nada;
  directores "Por confirmar" visibles; "eligido" → "elegido" en el manifiesto.
- Cursor propio SACADO del sitio real (Layout, global.css, index, 404, project) a pedido de Pablo: cursor del sistema en todo.
- 4 · Créditos (nueva): estudio de 16 productoras (Landia, Biscuit, Academy, Iconoclast, Stink, Somesuch…) → la pieza a pantalla
  completa + índice tipográfico de todas las piezas; la del centro se enciende y el fondo corta a su imagen.
- Moviola: deslizar sobre el visor en el celular = pieza siguiente/anterior.

## 22 dic 2026 (tarde)
- Original: VELVET del hero ahora se mide y entra entero en cualquier ancho, con interletrado proporcional (fijo en -12 se
  pisaban las letras en el celular). Mismo arreglo en la mejorada. Control de ajuste: 4 versiones × 7 tamaños (360→1920) sin desbordes.
- Personalidad Velvet = terciopelo (`src/versiones/_comun/terciopelo.ts`, telón dibujado en WebGL):
  mejorada = letras de terciopelo que se disuelven en el trabajo al bajar; Moviola = el visor abre con telón y empieza el reel;
  Créditos = el inicio es el telón con VELVET, se abre con el scroll. Ningún inicio arranca con la cara de alguien.

## 22 dic 2026 (noche)
- Borradas Original mejorada y Moviola (Pablo se quedó con Créditos). Nuevas desde Créditos, buscando creatividad + diseño premium:
  Estreno (`estreno.astro`: sala de cine, telón recogido enmarca la pantalla, la sala se tiñe con el color de la pieza; `terciopelo.luz()`)
  y Tacto (`tacto.astro` + `_comun/tacto.ts`: VELVET grabado en terciopelo, el puntero peina la tela).

## 22 dic 2026 (cierre)
- Pablo se queda con Estreno y Tacto. Borrada Créditos; la Original sale del comparador (el sitio publicado sigue intacto).
- Investigación de cómo muestran su trabajo Iconoclast, Somesuch, Park, Rattling Stick, Academy, Anonymous Content, Pulse/London Alley,
  Landia, Division, Mama, Agosto → nueva versión Función (`funcion.astro`): telón que se abre solo y enmarca una pieza a pantalla
  completa, línea de tiempo que avanza, color de la obra tiñe todo, "Ver pieza" abre la película (YouTube) en una sala con anterior/siguiente.
- Marcas (pedido de Pablo: "no son un detalle menor"): `src/versiones/_comun/Marcas.astro`, compartida por todas las versiones,
  antes de "Lo que hacemos". Lista = `clients` de src/data/projects.ts; rótulo "Filmamos para" (del sitio original).

## 22 dic 2026 (más efectos y tipografías)
- Pablo sigue sólo con Tacto y Función. Estreno sacada del comparador; copia en `.versiones-guardadas/` (ignorada por git).
- `_comun/proyector.ts`: piezas en WebGL que pasan con un pliegue de tela (vetas + corrimiento de color), respiran y siguen al puntero.
- Tacto II (`tacto2.astro`): Instrument Serif; borde curvo al subir el terciopelo; títulos en contorno, el activo con la película adentro.
- Función II (`funcion2.astro`): Bodoni Moda; VELVET se vuelve ventana a la película y la cámara la atraviesa; títulos palabra por
  palabra que entran como ventana y se vuelven sólidos. (Letra por letra rompe el espaciado de la Bodoni: no volver a eso.)
- Marcas con LOGOS (pedido de Pablo): `public/marcas/*.png`, blancos y recortados, teñidos de crema con mask; mismo peso visual
  (alto según proporción). Fuentes: Wikimedia/Wikipedia (Netflix, HBO Max 2025, Puma, Visa, Under Armour, EA Sports, Danone, Star+,
  Betano, DirecTV) y las webs oficiales (Corona, Vista Energy). Hover en desktop: de fondo, la pieza de esa marca. Antes de publicar:
  que Juan confirme que puede mostrar los logos de sus clientes y, si tiene, mandar los oficiales en alta.
- Borradas las primeras Tacto y Función (pedido de Pablo). Tacto II → `tacto.astro` (/v/tacto), Función II → `funcion.astro` (/v/funcion).
- Prueba tipográfica SOBRE LAS VERSIONES REALES: `_comun/letras.ts` (?t=a…h cambia títulos, texto y mono; sin ?t, la letra propia).
  En /ver, fila "Tipografía" (se suma a la versión elegida). A Bodoni Moda+Geist, B Fraunces+Instrument Sans, C Gloock+Hanken Grotesk
  (reemplazo de Canela+Söhne), D Cormorant Garamond+Manrope, E Anton+Inter, F Syne+Inter, G DM Serif Display+DM Sans, H Marcellus+Jost.
  La muestra aparte (`tipos.astro`) se borró.
- Mix 1 y Mix 2 (pensadas para Tacto; cada letra con papel fijo vía --tit y --cur): Mix 1 = Gloock (VELVET, títulos) + Cormorant
  itálica (acentos, servicios alternados) + Hanken Grotesk. Mix 2 = Gloock (VELVET) + Anton en mayúsculas (títulos de piezas, como
  afiche; la película se ve adentro) + Cormorant itálica + Inter.

## 22 dic 2026 (noche, Tacto sola)
- Pablo se queda SÓLO con Tacto. Función movida a `.versiones-guardadas/funcion.astro` (no borrada) y sacada del comparador.
- Mix 3–7 (estudio: Somesuch usa Ivar + Sweet Sans, Iconoclast Replica, Fermented Film Mona Sans angosta + Instrument Serif):
  3 Fraunces filosa + Tenor Sans en rótulos + Instrument Sans · 4 Inter Tight apretada + Instrument Serif itálica ·
  5 Instrument Serif + Mona Sans angosta en mayúsculas · 6 Bodoni Moda + Jost · 7 Syne gruesa + Instrument Serif itálica.
- Línea bajo VELVET ("Creative Company · Buenos Aires · Est. 2018"): ya no va en mono espaciada (Pablo: "rompe"); ahora cursiva de la
  letra de acentos (--cur), en caja normal.
- "Creative Company · Buenos Aires · Est. 2018" SALE de la portada (Pablo): ahora es la firma del cierre, en cursiva chica bajo el mail. La portada queda sólo con VELVET en el terciopelo.
- Portada = sólo VELVET (sin "Trabajo ↓"). "Contacto" aparece recién al empezar a bajar (body.movio, scrollY > 12).
- Ajuste tipográfico de Tacto: contorno de títulos con filtro SVG (#contorno, por fuera de la letra, FINO a pedido de Pablo; el -webkit-text-stroke mostraba
  las líneas internas de las letras variables); alineación óptica a la izquierda; text-wrap balance/pretty; raya "—" pegada
  a la palabra anterior (no empieza renglón); "/" de servicios pegada a su palabra; todos los rótulos .64rem / .22em; mayúsculas grandes
  con interletrado menos cerrado.
- TIPOGRAFÍA FIJA de Tacto = Mix 2 (pedido de Pablo; borradas las demás opciones): Gloock (VELVET, logo, servicios, cierre) + Anton
  en mayúsculas (títulos de piezas, como afiche) + Cormorant Garamond itálica (acentos, servicios alternados, mail, firma) + Inter
  (texto y TODOS los rótulos, 500, .64rem/.22em; ya no hay mono). Hover de títulos = las letras se abren (Anton no tiene cursiva).
  Títulos en mobile: clamp(1.9rem,9.6vw,3.3rem) → ninguno pasa de dos renglones de 320 a 760 px.
  Única alternativa en /ver: "Mix 2 B" (?t=m2b) = títulos en Mona Sans angosta 700 en vez de Anton.
- VUELVE EL ROJO (Pablo: "a partir del punto en el que terminan de mostrarse los trabajos"): `.roja` envuelve Marcas + servicios +
  cierre + pie sobre terciopelo (canvas sticky con tacto() sin palabra, se peina). El borde de arriba entra como arco y se aplana
  (mask con --ax/--ay). Marcas sin viñeta rectangular dentro de .roja. (Se descartó el telón fijo que bajaba sólo al final.)
- Transición trabajos → rojo SIN BORDE (Pablo: "algo progresivo en el fondo"): `.fondo-rojo` = canvas fijo detrás de todo (z 1);
  a lo largo de ~1 pantalla de scroll la película se apaga y el terciopelo se enciende (opacidad + brillo, como luces de sala).
- Grabado igual en celular y compu: el canto del relieve se mide en proporción a la letra (uniform uE = desenfoque × 1,2), antes era
  en píxeles fijos y en compu se veía blando y en celular duro. Relieve algo más sutil (×2,3).
- FINAL: última pantalla (.final, 100svh): frase arriba (sube palabra por palabra), mail y firma; VELVET se hunde en la tela como un
  sello al llegar al final (tacto() con opciones { y:.7, alto:.36, manual } + presion(k) según lo que falta de scroll); pie abajo.
  El logo chico de la barra se oculta en la última pantalla (body.final).
- FINAL REDISEÑADO (Pablo: "rediseñá todo el final"; la transición queda): "Lo que hacemos" = índice editorial (rótulo quieto a la
  izquierda, un servicio por renglón con filetes; suben al entrar; se enciende el del centro con filete dorado). Última pantalla:
  frase a la izquierda en dos renglones + "ordinario." grande y corrido; mail y firma a la derecha (en celular abajo); VELVET
  grabado y.74 / alto .4 / ancho .94; pie en tres columnas. Medido: servicios entran encendidos de 320 a 1920 px.
- Home → trabajos con la MISMA transición progresiva (Pablo): la tela del inicio es fija detrás (.portada .tela fixed, z 1) y se apaga
  (opacidad + brillo) en ~1 pantalla mientras la película se enciende (encendido); ya no hay borde curvo ni clip-path.
- Paralaje del final (paralaje()): servicios se corren de costado en sentidos alternados (6vw compu / 3vw celular, en su lugar al
  pasar por el centro; li con clip-path inset(0 -100vw)); frase, "ordinario." (también de costado) y Hablemos llegan a distintas
  velocidades y se acomodan al llegar abajo. El sello VELVET se marca en el último 38% de pantalla.
- Mail + firma del cierre REEMPLAZADOS por "Hablemos ↗" (pedido de Pablo) que abre el mail (mailto). La firma "Creative Company ·
  Buenos Aires · Est. 2018" ya no está en el sitio.
- NITIDEZ del grabado (Pablo: "en desktop está desenfocado"): la palabra se dibujaba a ~mitad de resolución en compu (tope de máscara
  1400 px + canvas a 1,5× en retina). Ahora máscara hasta 2880 px y canvas hasta 2× (1,5× en táctil); canto más fino
  (desenfoque = fs × .0036, muestreo × 1,5). Se ve igual de nítido en celular y compu.
- VELVET del final SACADO (Pablo): la tela del final es lisa (se peina). Frase + Hablemos centrados en la última pantalla; el logo chico
  de la barra vuelve a verse siempre. (tacto.ts conserva las opciones y/alto/manual + presion() por si se reusan.)
- Sin "Contacto" en la barra (Pablo): el único llamado es "Hablemos" al final. Hablemos rediseñado "más jugado, más exclusivo":
  enorme (16,5vw compu / 24vw celular), Cormorant itálica en DORADO DE IMPRENTA (degradé tipo foil con brillo que pasa, 9 s; al
  pasar el mouse corre más rápido y las letras se abren), imán hacia el puntero (sólo mouse). Sin subrayado ni flecha.
  Composición: frase arriba a la izquierda, Hablemos abajo a la derecha como respuesta.
- CIERRE = placa final de película (Pablo rechazó el Hablemos dorado enorme): frase centrada + "HABLEMOS" en versalitas Gloock
  espaciadas entre dos filetes (hover: filetes se estiran, letras se abren, dorado). Investigación: las productoras grandes
  (Smuggler, Iconoclast, Somesuch) cierran con contacto directo y sereno (quién, dónde, redes), sin efectos.
- Auditoría simulada (22 dic): Marcas sin cajas sobre la tela (logos flotan). Pendientes propuestos: páginas de proyecto siguen con el
  diseño viejo (inconsistencia mayor); títulos activos con afiches que tienen texto (HBO) se ensucian → elegir cuadros limpios;
  meta description / og:image cuando pase al sitio real.
- Frase del cierre (Pablo eligió mi recomendación): "Todavía no filmamos *lo mejor.*" (antes "Lo siguiente no debería ser ordinario").
  "no&nbsp;filmamos" con espacio duro → corta "TODAVÍA / NO FILMAMOS"; el partidor de palabras respeta el espacio duro.

## 23 dic 2026
- PÁGINA DE PROYECTO con estilo Tacto: `src/versiones/_proyecto/[slug].astro` → /v/tacto/<slug> (sólo dev; ruta inyectada en
  astro.config; los archivos de src/versiones que empiezan con _ no se inyectan como versión). Los títulos del home de Tacto llevan ahí.
  Recorrido: la pieza a pantalla completa (proyector: respira y sigue al puntero) + título-afiche Anton que sube por renglón,
  cliente, categoría · año y REPRODUCIR (mismo llamado que Hablemos) → sala oscura con YouTube (Cerrar / Esc / clic afuera) →
  Créditos o Información (rótulo quieto + filetes, como "Lo que hacemos"), Sinopsis en Cormorant itálica, Case Study 01–03 →
  vuelve el terciopelo rojo (misma transición progresiva) con SIGUIENTE PROYECTO en contorno que se llena con su película (hover;
  en celular al llegar) + el mismo pie. Los "Por confirmar" no se muestran. OJO: el caso de Di María trae en el texto
  "Detalles de métricas — por confirmar con Netflix" (dato de projects.ts, pendiente de Juan).
- Al pasar Tacto al sitio real: cambiar los links /v/tacto/<slug> → /project/<slug>.
- Pie en el celular ordenado (Pablo): redes arriba repartidas a lo ancho + filete; abajo chico "© 2026 · Velvet · Buenos Aires, AR"
  a la izquierda y "blo pa/ ↗" a la derecha. Igual en el home y en la página de proyecto.
- HOME IGUAL EN CELULAR Y COMPU (Pablo): en tacto.ts la luz y las ondas se medían con el ALTO de la pantalla → en el celular el foco
  iluminaba toda la tela (plana) y el canto casi no brillaba. Ahora: foco circular y ondas medidos con √(ancho×alto)·.79 (en una
  compu 1440×900 da exactamente lo de antes), dirección de la luz sobre las letras medida con el ancho (uS = 1.6, 1.6·alto/ancho),
  recorrido vertical del foco achicado en proporción, y máscara al doble en pantallas chicas (k hasta 2) para que el canto sea igual de fino.
  OJO al editar drawMask: dos veces un comentario se comió la línea `M.width = …; M.height = …` (la palabra sale borrosa/estirada).
- Peinado (Pablo: "le da un toque especial"): huella más marcada (.55 → .68 compu, .8 táctil) y en el celular el dedo peina aunque la
  página baje (touchstart/touchmove, porque el navegador corta los pointermove al empezar el scroll).
- 23 dic: TACTO PASA A SER EL SITIO (Pablo: "esta es la versión de sitio que va a quedar"). Movidos a src/pages, src/lib y
  src/components; borrados letras.ts (prueba tipográfica), terciopelo.ts, Layout.astro, global.css y la fila Tipografía de /ver.
  Links internos /project/<slug>, "← Trabajo" → /#trabajo. 404 nueva. Unido a main.
- OJO: cambiar de rama (git switch) toca astro.config y el servidor se reinicia a medias → /ver da 404. Reiniciar el servidor COMPLETO.
- Peinado: Pablo NO quiso los ajustes (huella más marcada + dedo que peina al bajar): "funcionaban mejor antes". Vuelto a la huella .55
  y sólo pointermove. No volver a tocar el peinado sin que lo pida.

- Firma de autor (23 dic): pie del home y de cada proyecto con «Diseñado por ◆ blopa», igual que BeOkey/BassLayer: enlaza a https://www.blopavela.com/?ref=velvet, gema WebGL en public/js/blopa-gema.js (copia idéntica de BeOkey; si cambia allá, copiarla). ACTUALIZADO: Pablo la quiso SOLA al final, grande y centrada (.firma-fin, debajo del pie): «Diseñado por» chico, gema 76px (64 en mobile) sin el nombre aparte (Pablo: el nombre ya está dentro de la gema), gema 88px (76 en mobile); al pasar el mouse crece y brilla. El pie quedó: copyright a la izquierda y redes a la derecha.
- Redes del pie (23 dic): íconos de trazo fino (Instagram, LinkedIn, YouTube) en crema, dorados al pasar el mouse, con aria-label. Compu: copyright izq / íconos der. Celular: íconos centrados arriba, copyright centrado abajo.
- Link para Juan (23 dic): https://velvetcc.vercel.app (proyecto Vercel `velvet`, cuenta blopave, conectado a blopave/Velvet: cada push a main se publica solo ahí). Protección de login desactivada a propósito. velvetcc.com NO está conectado a este proyecto.
