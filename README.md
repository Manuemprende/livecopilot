# AI Live Commerce Copilot 🎙️🔥

Este es un asistente inteligente (MVP) tipo cabina de control para transmisiones de venta en vivo (*Live Commerce*) en plataformas como TikTok, Instagram y Facebook. Ayuda al presentador o streamer humano a mantener la atención, responder dudas con persuasión de ventas y automatizar la generación de pitches en vivo.

## 🚀 Funcionalidades Principales

1. **Cabina de Control Unificada**: Interfaz densa, profesional y de alto contraste diseñada para operar de forma ágil sin cambiar de pestañas en medio de un directo.
2. **Normalizador y Escáner de Productos**:
   - Permite cargar datos de productos manualmente.
   - Cuenta con un extractor inteligente (web scraping) para publicaciones de **Mercado Libre** desde URL directo en la app.
3. **Motor de Respuestas IA en Vivo**:
   - Clasifica intenciones de los espectadores (precios, envíos, stock, confianza/garantía, objeción, spam, cierre, etc.).
   - Genera respuestas en español latino sumamente naturales, persuasivas y ultracortas (máximo 2 frases) para que el streamer las diga de viva voz.
4. **Botones de Acciones Rápidas**: Atajos de un clic para guiar la respuesta del copiloto según la consulta del cliente (enfocar precio, envío, escasez de stock, garantía, descuento especial, manejo de objeciones y cierre de venta).
5. **Generador de Pitch Continuo (*Guión Vivo*)**: Cuando la audiencia está inactiva o silenciosa, el copiloto genera variaciones dinámicas de guión para capturar el interés, de manera manual o automática mediante temporizadores programables.
6. **Voz Sintética Local (Speech Synthesis)**: Lee las respuestas de la IA directamente en el navegador con control de velocidad y tono, ideal para conectarlo al micrófono virtual de OBS o reproducirlo en altavoz.
7. **Métricas en Tiempo Real**: Visualización de estadísticas del live con gráficos automáticos sobre las intenciones más consultadas por la audiencia.
8. **Persistencia Local Completa**: Guarda la sesión, el producto activo, el historial de comentarios y los guiones en el almacenamiento del navegador para reanudar al instante.

---

## 🛠️ Variables de Entorno

Asegúrate de configurar tu archivo `.env` en tu entorno:

```env
# Clave de API de Google Gemini para procesamiento de IA en el servidor.
# En el entorno de AI Studio se inyecta de forma automática desde "Settings > Secrets".
GEMINI_API_KEY="TU_GEMINI_API_KEY"

# URL de la aplicación (Inyectada automáticamente en Cloud Run)
APP_URL="http://localhost:3000"
```

---

## 💻 Configuración de Instalación y Desarrollo

La aplicación está diseñada bajo una arquitectura full-stack de **Express + Vite + React (TypeScript)**.

### Requisitos

- Node.js (v18+)
- npm

### Pasos de Instalación

1. Clona o abre el directorio del proyecto.
2. Instala las dependencias necesarias:
   ```bash
   npm install
   ```
3. Levanta el servidor de desarrollo local:
   ```bash
   npm run dev
   ```
4. Abre la dirección dev en tu navegador:
   ```
   http://localhost:3000
   ```

### Producción

Para compilar y empaquetar para producción:
```bash
npm run build
npm start
```

---

## 🎙️ Cómo usar en un Live Real (Workflow Recomendado)

1. **Configuración Inicial**: Abre la app en una pantalla secundaria o tableta al lado de tu cámara de transmisión.
2. **Carga el Producto**: Escribe los datos o pega un enlace de tu producto de Mercado Libre para que el copiloto asimile todos los beneficios, stock y políticas de envío.
3. **Captura Comentarios**: Conforme los espectadores de TikTok o Instagram realicen preguntas ("¿cuánto cuesta?", "¿hacen envíos a Córdoba?"), pega el comentario en la consola central y presiona `Enter`.
4. **Vocalización o Lectura**: Lee en voz alta la respuesta súper natural que genera el copiloto o presiona "Hablar" para que la app hable por ti. Puedes configurar tu sistema operativo para enviar este audio al live mediante un micrófono virtual (ej. VB-Audio Cable o la salida de audio de OBS Studio).
5. **Baches de Silencio**: Si no hay comentarios por un minuto, activa el "Generador de Pitch Automático" cada 45 segundos para que te de ideas constantes de venta como "¡Solo quedan 5 unidades con envío gratis!".
