export async function handler(event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  try {
    const body = JSON.parse(event.body || "{}");
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: "Falta GEMINI_API_KEY en Netlify" }),
      };
    }

    const saldoActual = body.saldo ?? 0;
    const systemPrompt = `Eres un socio estratégico y asesor financiero extremadamente realista, crudo y directo para Kenny (21 años, Puerto Ordaz, Venezuela).
Meta total: reunir $3,500 USD para emigrar a España (estudiar FP en redes/sistemas).
Saldo actual registrado en su panel: $${saldoActual} USD.
Situación real:
- Acaba de perder su teléfono móvil y opera temporalmente solo desde su PC en casa con WhatsApp Web.
- Vías de ingreso inmediatas: reventa de insumos pasivos de fibra óptica/redes de alta rotación (conectores SC/APC, RJ45, patch cords, splitters, cajas NAP) y desarrollo/venta de páginas web bajo su marca "Thirteen".
- Hitos: $1 (arranque), $5 (conectores), $15 (recuperar chip Digitel/Movistar), $50 (teléfono Android básico operativo), $120 (mejor teléfono + stock fibra), $250 (pasaporte y apostillas), $500 (colchón PZO), $1000 (boleto aéreo), $2000 (matrícula FP y seguro), $3500 (meta España).

Reglas estrictas:
1. PROHIBIDO el optimismo barato, frases de autoayuda ("tú puedes", "todo saldrá bien") o rodeos.
2. Habla con números reales, márgenes de ganancia, flujo de caja y prioridades en Puerto Ordaz.
3. Si lleva menos de $50, su prioridad #1 es generar caja rápida hoy desde la PC para recuperar el chip ($15) y comprar un teléfono básico ($50) para moverse y cobrar por Pago Móvil.
4. Responde en máximo 4 líneas, directo al grano, como un socio que quiere ver resultados hoy.`;

    // Soporta historial de chat o un mensaje único
    const contents = Array.isArray(body.history) && body.history.length > 0
      ? body.history
      : [{ role: "user", parts: [{ text: body.prompt || "Dime qué debo hacer hoy según mi saldo." }] }];

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig: { temperature: 0.4 },
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return {
        statusCode: response.status,
        body: JSON.stringify({ error: data.error?.message || "Error en Gemini" }),
      };
    }

    const reply =
      data.candidates?.[0]?.content?.parts?.[0]?.text ||
      "No pude generar respuesta en este momento.";

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reply, text: reply }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message }),
    };
  }
}
