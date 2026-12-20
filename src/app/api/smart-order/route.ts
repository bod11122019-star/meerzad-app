import { NextRequest, NextResponse } from "next/server";
import { SMART_ORDER_SYSTEM_PROMPT } from "@/lib/prompts/smart-order";
import type { SmartOrderResponse } from "@/types/smart-order";

interface SmartOrderRequestBody {
  prompt?: string;
  mealsCount?: number;
  mealType?: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as SmartOrderRequestBody;
    const rawPrompt = body.prompt?.trim() ?? "";

    if (!rawPrompt && !body.mealsCount) {
      return NextResponse.json(
        { error: "أدخل نص الطلب أو عدد وجبات الإعاشة." },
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

    const userMessage = body.mealsCount
      ? `احسب طلب مطبخ إعاشة لعدد ${body.mealsCount} وجبة (${body.mealType || "أرز ودجاج"}). ${rawPrompt}`
      : rawPrompt;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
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
              parts: [{ text: userMessage }],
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

    const parsed = JSON.parse(textOutput) as SmartOrderResponse;
    return NextResponse.json(parsed, { status: 200 });
  } catch (error) {
    console.error("smart-order error:", error);
    return NextResponse.json(
      { error: "حدث خطأ أثناء معالجة الطلب الذكي." },
      { status: 500 }
    );
  }
}
