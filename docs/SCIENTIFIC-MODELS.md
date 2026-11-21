# Modelos científicos y procedencia

## Estado
Esta versión de laboratorio no transmite señales. Distingue distancia aparente de observación y el futuro cálculo de intercepción de una señal emitida desde la Tierra.

## Fuente
NASA/JPL Horizons, objeto Voyager 1 (-31), centro geocéntrico (500@399). Se solicita QUANTITIES=20; el parser debe contrastarse con una respuesta real antes de publicar.

## Modelo simplificado
El tiempo mostrado es distancia aparente / 299792.458 km/s. No equivale necesariamente al tiempo de propagación de una señal ascendente emitida ahora.

## Modelo de intercepción
Para vectores de posición en km respecto de un marco inercial compartido, r = r_V(t0) - r_E(t0), v = velocidad de la nave en km/s, resolver |r+vt| = ct con t>0. La aproximación supone velocidad constante e ignora aceleración y otros efectos de orden superior.

## Limitaciones
La trayectoria visual no está a escala espacial; Horizons puede aportar efemérides que deben interpretarse de acuerdo con sus convenciones. La ausencia de telemetría debe mostrarse como indisponibilidad, nunca sustituirse por números inventados. La actividad de la DSN es independiente de los ecos.
