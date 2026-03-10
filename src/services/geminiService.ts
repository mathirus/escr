import { GoogleGenAI, Type } from "@google/genai";
import { AcquisitionType, OwnershipRecord } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function extractOwnershipFromImage(base64Data: string, mimeType: string): Promise<Partial<OwnershipRecord>> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType,
            },
          },
          {
            text: `Extract ownership history data from this legal deed document. 
            Return a JSON object with the following fields:
            - acquisition_type: one of "purchase", "donation", "inheritance", "exchange"
            - previous_owner: name of the person who sold/donated the property
            - deed_number: the number of the public deed
            - deed_date: the date of the deed (YYYY-MM-DD)
            - notary_name: name of the notary (escribano)
            - registry_data: registration info (tomo, folio, finca, etc.)
            
            If a field is not found, leave it empty.`,
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          acquisition_type: { type: Type.STRING },
          previous_owner: { type: Type.STRING },
          deed_number: { type: Type.STRING },
          deed_date: { type: Type.STRING },
          notary_name: { type: Type.STRING },
          registry_data: { type: Type.STRING },
        },
      },
    },
  });

  try {
    const data = JSON.parse(response.text || '{}');
    return data;
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    return {};
  }
}
