export async function handler(event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  try {
    const { prompt } = JSON.parse(event.body || "{}");
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: "Falta GEMINI_API_KEY en Netlify" }),
      };
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt || "Dame un consejo breve para ahorrar y cumplir mi meta." }] }],
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Error Gemini API:", JSON.stringify(data));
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
    console.error("Error función ia:", err);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message }),
    };
  }
}
