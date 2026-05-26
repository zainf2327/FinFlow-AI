/**
 * Service to interact with Google Gemini Vision API for receipt scanning.
 */
export async function extractReceiptData(imageBase64, mimeType = 'image/jpeg') {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('Gemini API key is not configured. Please set VITE_GEMINI_API_KEY in .env.');
  }

  // Remove the data URL prefix if present (e.g., "data:image/jpeg;base64,")
  const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, '');

  const prompt = `You are a financial receipt parser. Extract the following details from this receipt:
1. Merchant/Payee name (merchant)
2. Total amount spent (amount, as a number, e.g. 15.75)
3. Date of purchase (date, in YYYY-MM-DD format. If date is not clear or missing, use today's date)
4. Category of expense (category). Choose the best fit from: Housing, Groceries, Utilities, Dining, Entertainment, Transport, Other.

Return a raw JSON object ONLY, with no markdown code blocks (do not wrap in \`\`\`json ... \`\`\`), no extra text, and no conversational filler.
Format:
{
  "merchant": "Merchant Name",
  "amount": 12.34,
  "date": "2026-05-22",
  "category": "Dining"
}`;

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType: mimeType,
                  data: base64Data
                }
              }
            ]
          }
        ],
        generationConfig: {
          responseMimeType: "application/json"
        }
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Gemini API error: ${response.status} ${response.statusText} - ${errText}`);
    }

    const resJson = await response.json();
    let text = resJson.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!text) {
      throw new Error('No text returned from Gemini Vision API.');
    }

    // Sanitize in case markdown blocks were returned despite instructions
    text = text.trim();
    if (text.startsWith('```')) {
      text = text.replace(/^```json\s*/, '').replace(/```$/, '').trim();
    }

    const parsedData = JSON.parse(text);
    return {
      merchant: parsedData.merchant || '',
      amount: typeof parsedData.amount === 'number' ? parsedData.amount : parseFloat(parsedData.amount) || 0,
      date: parsedData.date || new Date().toISOString().split('T')[0],
      category: parsedData.category || 'Other'
    };
  } catch (error) {
    console.error('Error in extractReceiptData:', error);
    throw error;
  }
}
