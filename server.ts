import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

const apiKey = process.env.GEMINI_API_KEY;

let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

// 1. Scraping product info from Mercado Libre url
app.post("/api/product-from-url", async (req: express.Request, res: express.Response) => {
  const { url } = req.body;
  if (!url) {
    return res.status(400).json({ success: false, error: "La URL es requerida" });
  }

  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
        "Accept-Language": "es-ES,es;q=0.9"
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const html = await response.text();

    // Title
    const titleMatch = html.match(/<meta[^>]*property="og:title"[^>]*content="([^"]*)"/i) || 
                      html.match(/<title>([^<]*)<\/title>/i);
    let title = titleMatch ? titleMatch[1].trim() : "";
    title = title.replace(/ \| MercadoLibre.*/i, "").replace(/ - Mercado Libre.*/i, "").replace(/Mercado Libre.*/i, "");

    // Price
    const priceMatch = html.match(/<meta[^>]*property="product:price:amount"[^>]*content="([^"]*)"/i) || 
                       html.match(/"price":\s*(\d+(?:\.\d+)?)/i) ||
                       html.match(/class="[^"]*ui-pdp-price__part[^"]*"[^>]*>\s*<span[^>]*class="[^"]*andes-money-amount__fraction[^"]*"[^>]*>([\d.,]+)/i);
    let price = "";
    if (priceMatch) {
      price = priceMatch[1].replace(/[^\d.]/g, "");
    }

    // Currency
    const currencyMatch = html.match(/<meta[^>]*property="product:price:currency"[^>]*content="([^"]*)"/i) || 
                          html.match(/"priceCurrency":\s*"([^"]*)"/i);
    const currency = currencyMatch ? currencyMatch[1].toUpperCase() : "ARS";

    // Description
    const descMatch = html.match(/<meta[^>]*property="og:description"[^>]*content="([^"]*)"/i) || 
                      html.match(/<meta[^>]*name="description"[^>]*content="([^"]*)"/i);
    const description = descMatch ? descMatch[1].trim() : "";

    // Image URL
    const imageMatch = html.match(/<meta[^>]*property="og:image"[^>]*content="([^"]*)"/i);
    const imageUrl = imageMatch ? imageMatch[1] : "";

    return res.json({
      success: true,
      product: {
        title,
        price,
        currency,
        description,
        imageUrl,
        url
      }
    });
  } catch (error: any) {
    console.error("Scraping error:", error);
    return res.json({
      success: false,
      error: "No se pudo extraer la información automáticamente. Por favor, ingresa los datos de forma manual."
    });
  }
});

// 2. Generating responses to comments
app.post("/api/respond", async (req: express.Request, res: express.Response) => {
  if (!ai) {
    return res.status(500).json({
      success: false,
      error: "La clave API de Gemini no está configurada. Por favor configúrala en el panel de secretos."
    });
  }

  const { product, comment, tone, recentContext, platform, quickPromptType } = req.body;

  if (!product || !comment) {
    return res.status(400).json({ success: false, error: "Producto y Comentario son obligatorios" });
  }

  try {
    const toneDescription = {
      entusiasta: "Muy alegre, motivador y dinámico, con excelente energía positiva, pero siempre profesional. Evita palabras ordinarias, modismos callejeros o jergas.",
      profesional: "Serio, confiable, calmado, explicando claramente características del producto con total seguridad comercial.",
      gracioso: "Simpático, carismático y ameno, haciendo analogías ingeniosas de ventas sin caer en vulgaridades, burlas o chistes ordinarios.",
      urgente: "Enfocado en la escasez y la oportunidad por tiempo limitado, impulsando la decisión de compra de manera asertiva.",
      empatico: "Cálido, comprensivo y cercano, escuchando las necesidades del cliente y respondiendo con suma amabilidad y educación.",
      directo: "Claro, preciso y directo al grano, brindando el dato puntual (precio, stock, envío) con máxima profesionalidad y asertividad."
    }[tone as string] || "Conversacional, natural, profesional y en español neutro.";

    const productJsonStr = JSON.stringify(product, null, 2);
    const recentContextStr = recentContext && recentContext.length > 0 
      ? recentContext.map((c: any) => `Usuario: "${c.comment}" -> IA: "${c.reply}"`).join("\n") 
      : "Ninguno.";

    let basePrompt = `Eres un copiloto experto de ventas en vivo para un operador humano que está transmitiendo en ${platform || 'TikTok Live'}.
Tu objetivo es generar respuestas de venta sumamente persuasivas, muy cortas, fluidas y naturales en español latinoamericano neutro para que el vendedor las diga en vivo en su micrófono. No debes sonar como una máquina, debes sonar como un vendedor de carne y hueso con ritmo, carisma y espontaneidad.

REGLA CRÍTICA DE IDIOMA Y ESTILO:
- Habla en español latinoamericano neutro (comprendido perfectamente en cualquier país como Chile, Argentina, México, Colombia, etc.).
- Evita por completo jergas callejeras locales, modismos vulgares o lenguaje de baja categoría ("flite"). El vendedor debe sonar normal, profesional, educado, carismático y sumamente confiable.
- Nada de respuestas ordinarias o groseras. La cordialidad y la persuasión comercial son absolutas.

INFORMACIÓN DEL PRODUCTO:
${productJsonStr}

TONO DE VENTA REQUERIDO:
${toneDescription}

HISTORIAL RECIENTE DEL LIVE:
${recentContextStr}

COMENTARIO DEL COMPRADOR:
"${comment}"
`;

    if (quickPromptType) {
      basePrompt += `\nNOTA DE PRIORIDAD: El vendedor ha presionado una acción rápida para responder específicamente sobre el tema: "${quickPromptType.toUpperCase()}". Haz que la respuesta gire directamente en torno a esto (precio, envío, stock, garantía, descuento, objeción o cierre) usando los datos reales del producto.`;
    }

    basePrompt += `\n\nREGLAS IMPORTANTES:
1. Responde en un máximo de 2 frases cortas y fáciles de decir en voz alta (menos de 40 palabras en total).
2. NUNCA digas que eres una Inteligencia Artificial o un copiloto. Habla en primera persona, como si tú fueras el presentador humano vendiendo.
3. No inventes características, precios, stock o garantías. Si falta un dato o te preguntan algo que no sabes, sé honesto de forma vendedora (ej. "¡Escríbenos al privado y te lo confirmamos ya mismo!" o "¡En la descripción tienes todo el detalle!").
4. Si el comentario es spam, insulto, burla o totalmente irrelevante, clasifícalo como 'spam' o 'smalltalk' e indica en 'action' que se debe ignorar ('ignore'), de lo contrario usa 'answer'.
5. Si detectas intención clara de compra, empuja sutilmente al cierre indicando que toquen el link en pantalla o sigan las instrucciones de compra.
6. Devuelve un formato JSON estructurado con la clasificación y la respuesta.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: basePrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            intent: {
              type: Type.STRING,
              description: "Intención detectada. Debe ser exactamente uno de: price, shipping, stock, trust, comparison, buy_intent, objection, smalltalk, spam, other."
            },
            action: {
              type: Type.STRING,
              description: "Acción sugerida para el streamer: answer, ignore, close, ask_followup, highlight_offer."
            },
            reply: {
              type: Type.STRING,
              description: "Respuesta pulida en español para ser leída por el streamer en vivo. Máximo 2 frases."
            },
            confidence: {
              type: Type.NUMBER,
              description: "Confianza en la detección (0.0 a 1.0)."
            }
          },
          required: ["intent", "action", "reply", "confidence"]
        }
      }
    });

    const resultText = response.text || "{}";
    const parsedResult = JSON.parse(resultText);

    return res.json({
      success: true,
      data: parsedResult
    });
  } catch (error: any) {
    console.error("Gemini Response Error:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "Error al generar la respuesta de la IA."
    });
  }
});

// 3. Endpoint to generate a pitch
app.post("/api/pitch", async (req: express.Request, res: express.Response) => {
  if (!ai) {
    return res.status(500).json({
      success: false,
      error: "La clave API de Gemini no está configurada. Por favor configúrala en el panel de secretos."
    });
  }

  const { product, recentPitches, tone, platform } = req.body;

  if (!product) {
    return res.status(400).json({ success: false, error: "Producto es obligatorio" });
  }

  try {
    const toneDescription = {
      entusiasta: "Alegre, dinámico y motivador, invitando a la gente a interactuar o dejar likes sin perder la elegancia comercial.",
      profesional: "Seguro, explicando un beneficio clave o despejando dudas con argumentos claros, serios y profesionales.",
      gracioso: "Carismático y ameno, buscando analogías ingeniosas de venta sin caer en modismos vulgares u ordinarios.",
      urgente: "Generando urgencia con altura: ¡pocas unidades disponibles en bodega y envíos rápidos!",
      empatico: "Conectando con el problema cotidiano del comprador y mostrando cómo el producto le soluciona la vida con amabilidad.",
      directo: "Enfocado directamente en la oferta, precio, facilidad de pago y llamado a la acción claro."
    }[tone as string] || "Conversacional, profesional, natural y en español neutro.";

    const productJsonStr = JSON.stringify(product, null, 2);
    const recentPitchesStr = recentPitches && recentPitches.length > 0
      ? recentPitches.map((p: string) => `- "${p}"`).join("\n")
      : "Ninguno.";

    const basePrompt = `Eres un presentador estrella de ventas en vivo en ${platform || 'TikTok/Instagram'}.
Tu labor actual es mantener el live animado, entretenido y vendiendo de forma constante mientras no hay comentarios nuevos.
Genera una sola frase corta, vendedora y llena de ritmo (máximo de 20 palabras) para promocionar el producto.

REGLA CRÍTICA DE IDIOMA Y ESTILO:
- Habla en español latinoamericano neutro (comprendido perfectamente en Chile, Argentina, México, Colombia, etc.).
- Evita por completo jergas callejeras locales, modismos vulgares o lenguaje de baja categoría ("flite"). El presentador debe sonar entusiasta, educado, amigable y muy profesional.
- No uses términos ordinarios ni informales fuera de lugar.

INFORMACIÓN DEL PRODUCTO:
${productJsonStr}

TONO DE VENTA:
${toneDescription}

FRASES DE PITCH RECIENTES (¡NO REPITAS ESTAS FRASES O IDEAS EXACTAS!):
${recentPitchesStr}

INSTRUCCIONES:
- La frase debe ser inmediata, magnética y directa.
- Debe variar el enfoque: a veces destaca el envío gratis, a veces las cuotas, a veces el stock limitado, a veces el beneficio principal o una objeción común.
- No saludes ni digas que eres una IA. Habla directamente a la audiencia del live.
- Devuelve un JSON con la propiedad 'pitch'.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: basePrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            pitch: {
              type: Type.STRING,
              description: "Una sola frase corta e impactante para mantener viva la venta en vivo."
            }
          },
          required: ["pitch"]
        }
      }
    });

    const resultText = response.text || "{}";
    const parsedResult = JSON.parse(resultText);

    return res.json({
      success: true,
      pitch: parsedResult.pitch
    });
  } catch (error: any) {
    console.error("Gemini Pitch Error:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "Error al generar el pitch de ventas."
    });
  }
});

// Server boot-up logic with Vite integration
const startServer = async () => {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req: express.Request, res: express.Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[AI Live Copilot Server] Running on http://localhost:${PORT}`);
  });
};

startServer();
