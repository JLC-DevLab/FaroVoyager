# Faro Voyager — política de fuentes científicas (v0.7)

## Principios

1. Priorizar datos oficiales accesibles públicamente, con documentación, procedencia y condiciones de reutilización comprobadas.
2. Diferenciar «API pública», «datos abiertos» y «software open source»: son características diferentes.
3. Consultar las APIs de NASA/JPL **desde el backend**, no mediante llamadas directas del navegador. Aplicar caché, backoff y límites de frecuencia según https://ssd-api.jpl.nasa.gov/doc/.
4. Cada medida expuesta debe indicar fuente, observador, magnitud, modelo, unidades, fecha UTC y momento de última comprobación. No llamar «tiempo real» a una efeméride horaria.
5. No inventar valores durante cortes del proveedor. Mostrar estado de actualización no disponible y conservar la última medida únicamente si se etiqueta explícitamente como obsoleta.
6. No confundir distancias aparentes de observación con posiciones geométricas simultáneas ni con cálculo de interceptación uplink.
7. Los elementos 3D son representaciones artísticas no a escala salvo certificación específica de coordenadas/actitud. El modelo 3D actual no reproduce la orientación instrumental observada.

## Proveedores considerados

| Fuente | Finalidad | Estado |
| --- | --- | --- |
| NASA/JPL Horizons | Efemérides de Voyager 1 desde el geocentro, cantidad 20 | Integrado en `/api/voyager` |
| NASA/NAIF SPICE | Geometría y vectores de estado 3D, kernel validado | Candidato, aún no integrado |
| NASA DSN Now | Actividad de antenas mostrada por la visualización pública | Pendiente: confirmar interfaz de reutilización autorizada y condiciones |
| NASA Image & Video Library | Recursos audiovisuales con procedencia | Candidato, selección sujeta a derechos de cada recurso |

Documentación primaria:
- https://ssd-api.jpl.nasa.gov/doc/horizons.html
- https://ssd-api.jpl.nasa.gov/doc/
- https://naif.jpl.nasa.gov/
- https://eyes.jpl.nasa.gov/apps/dsn-now/
- https://api.nasa.gov/

## Cálculos actuales y su límite

- Horizonte: objeto `-31`, observador `500@399` (geocentro), `QUANTITIES='20'`.
- Conversión: `d_km = d_au × 149597870.7`.
- Aproximación fija: `t_s = d_km / 299792.458`.
- El cálculo actual NO resuelve la intercepción Tierra-Voyager para un fotón enviado a una fecha determinada, ni reconstruye el movimiento terrestre/sonda en coordenadas inerciales.
- La animación simbólica del eco usa la aproximación fija, comunicada como tal.

## Requisitos de precisión para una evolución posterior

- Solicitar vectores de estado en un mismo sistema de referencia inercial y en instantes físicamente consistentes.
- Resolver por iteración `||r_voyager(t0 + τ) − r_earth(t0)|| = c τ` usando efemérides propagadas o kernels SPICE.
- Registrar en el recibo versión del algoritmo, fecha, sistema de referencia, origen de efemérides y tolerancias.
- Añadir pruebas numéricas con casos de referencia y de límites antes de llamar «intercepción» al resultado.
