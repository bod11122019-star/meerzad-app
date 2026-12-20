import { NextRequest, NextResponse } from "next/server";
import { SMART_ORDER_SYSTEM_PROMPT } from "@/lib/prompts/smart-order";
import type { SmartOrderResponse } from "@/types/smart-order";

interface SmartOrderRequestBody {
  prompt?: string;
  mealsCount?: number;
  mealType?: string;
  imageBase64?: string;
  imageMimeType?: string;
  fileBase64?: string;
  mimeType?: string;
  fileName?: string;
}

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

function normalizeBase64(input: string): string {
  const trimmed = input.trim();
  const commaIdx = trimmed.indexOf(",");
  return trimmed.startsWith("data:") && commaIdx !== -1
    ? trimmed.slice(commaIdx + 1)
    : trimmed;
}

function extractJsonObject(raw: string): string {
  const cleaned = raw
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    return cleaned.slice(firstBrace, lastBrace + 1);
  }
  return cleaned;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as SmartOrderRequestBody;
    const rawPrompt = body.prompt?.trim() ?? "";

    const rawBase64 = body.imageBase64 ?? body.fileBase64 ?? "";
    const rawMime = body.imageMimeType ?? body.mimeType ?? "";

    const normalizedMime = rawMime.toLowerCase().trim();
    const cleanBase64 = rawBase64 ? normalizeBase64(rawBase64) : "";

    const hasImage = Boolean(cleanBase64 && normalizedMime);

    if (hasImage && !ALLOWED_IMAGE_MIME_TYPES.has(normalizedMime)) {
      return NextResponse.json(
        { error: "صيغة الملف غير مدعومة حالياً. استخدم JPG أو PNG أو WEBP." },
        { status: 400 }
      );
    }

    if (!rawPrompt && !body.mealsCount && !hasImage) {
      return NextResponse.json(
        { error: "أدخل نص الطلب أو عدد وجبات الإعاشة أو ارفع صورة قائمة." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "مفتاح GEMINI_API_KEY غير مضبوط في متغيرات البيئة." },
        { status: 500 }
      );
    }

    const textPart = body.mealsCount
      ? `احسب طلب مطبخ إعاشة لعدد ${body.mealsCount} وجبة (${body.mealType || "أرز ودجاج"}). ${rawPrompt}`
      : rawPrompt || "استخرج الأصناف والكميات والوحدات من الصورة المرفقة.";

    const parts: Array<
      | { text: string }
      | { inlineData: { mimeType: string; data: string } }
    > = [{ text: textPart }];

    if (hasImage) {
      parts.push({
        inlineData: {
          mimeType: normalizedMime === "image/jpg" ? "image/jpeg" : normalizedMime,
          data: cleanBase64,
        },
      });
    }

    const response = await fetch(
      `[https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=$](https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=$){apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: SMART_ORDER_SYSTEM_PROMPT }],
          },
          contents: [
            {
              role: "user",
              parts,
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.2,
          },
        }),
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      return NextResponse.json(
        { error: "فشل الاتصال بخدمة الذكاء الاصطناعي.", details: errText },
        { status: 502 }
      );
    }

    const data = await response.json();
    const textOutput: string | undefined =
      data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!textOutput) {
      return NextResponse.json(
        { error: "لم يرجع النموذج مخرجات صالحة." },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(extractJsonObject(textOutput)) as SmartOrderResponse;
    return NextResponse.json(parsed, { status: 200 });
  } catch (error) {
    console.error("smart-order error:", error);
    return NextResponse.json(
      { error: "حدث خطأ أثناء معالجة الطلب الذكي." },
      { status: 500 }
    );
  }
}
