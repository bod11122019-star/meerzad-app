import { NextRequest, NextResponse } from "next/server";
import { inflateRawSync } from "zlib";
import { SMART_ORDER_SYSTEM_PROMPT } from "@/lib/prompts/smart-order";
import {
  buildMatchedOrderAndAudit,
  type CatalogProductLite,
} from "@/lib/smart-order-matcher";
import type {
  ExtractedInvoiceItem,
  SmartOrderCategory,
  SmartOrderItem,
  SmartOrderResponse,
  SmartOrderUnit,
} from "@/types/smart-order";

interface SmartOrderRequestBody {
  prompt?: string;
  mealsCount?: number;
  mealType?: string;
  imageBase64?: string;
  imageMimeType?: string;
  fileBase64?: string;
  mimeType?: string;
  fileName?: string;
  invoiceSubtotal?: number;
}

const MAX_FILE_BYTES = 8 * 1024 * 1024; // 8 MB
const MAX_DOCX_TEXT_CHARS = 35_000;

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

const DOCX_MIME_TYPES = new Set([
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/msword",
]);

const ALLOWED_UNITS = new Set<SmartOrderUnit>([
  "كيلو",
  "شوال",
  "كرتون",
  "باليت",
  "علبة",
  "لتر",
]);

const ALLOWED_CATEGORIES = new Set<SmartOrderCategory>([
  "catering_bulk",
  "cafe_specialty",
  "packaging",
  "general",
]);

function normalizeUnit(unit?: string): SmartOrderUnit {
  const cleaned = (unit ?? "").trim();
  if (ALLOWED_UNITS.has(cleaned as SmartOrderUnit)) {
    return cleaned as SmartOrderUnit;
  }

  if (/كيلو|كجم|kg/i.test(cleaned)) return "كيلو";
  if (/شوال|خيشة|كيس|sack|bag/i.test(cleaned)) return "شوال";
  if (/باليت|pallet/i.test(cleaned)) return "باليت";
  if (/علبة|عبوة|باكيت|box|can/i.test(cleaned)) return "علبة";
  if (/لتر|liter|litre|gal/i.test(cleaned)) return "لتر";
  return "كرتون";
}

function normalizeCategory(
  category?: string,
  itemName?: string
): SmartOrderCategory {
  const cleaned = (category ?? "").trim();
  if (ALLOWED_CATEGORIES.has(cleaned as SmartOrderCategory)) {
    return cleaned as SmartOrderCategory;
  }

  const text = `${cleaned} ${itemName ?? ""}`.toLowerCase();
  if (/بن|قهوة|اسبريسو|espresso|v60|كورتادو|حليب|سيروب|specialty/i.test(text)) {
    return "cafe_specialty";
  }
  if (/أكواب|علب تغليف|أكياس|مناديل|packaging|cups/i.test(text)) {
    return "packaging";
  }
  if (/أرز|دجاج|زيت|لحم|إعاشة|catering|bulk/i.test(text)) {
    return "catering_bulk";
  }
  return "general";
}

function normalizeBase64(input: string): string {
  const trimmed = input.trim();
  const commaIdx = trimmed.indexOf(",");
  return trimmed.startsWith("data:") && commaIdx !== -1
    ? trimmed.slice(commaIdx + 1)
    : trimmed;
}

function decodeXmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) =>
      String.fromCharCode(parseInt(hex, 16))
    );
}

/**
 * يستخرج النصوص والجداول من ملف DOCX (ZIP) بدون حزم خارجية.
 */
function extractDocxText(buffer: Buffer): string {
  const entries = new Map<string, Buffer>();
  let offset = 0;

  while (offset + 30 <= buffer.length) {
    const signature = buffer.readUInt32LE(offset);
    if (signature !== 0x04034b50) break;

    const compressionMethod = buffer.readUInt16LE(offset + 8);
    const compressedSize = buffer.readUInt32LE(offset + 18);
    const fileNameLength = buffer.readUInt16LE(offset + 26);
    const extraFieldLength = buffer.readUInt16LE(offset + 28);

    const nameStart = offset + 30;
    const nameEnd = nameStart + fileNameLength;
    const dataStart = nameEnd + extraFieldLength;
    const dataEnd = dataStart + compressedSize;

    if (dataEnd > buffer.length) break;

    const fileName = buffer.subarray(nameStart, nameEnd).toString("utf8");
    const rawData = buffer.subarray(dataStart, dataEnd);

    if (
      fileName === "word/document.xml" ||
      /^word\/header\d*\.xml$/.test(fileName) ||
      /^word\/footer\d*\.xml$/.test(fileName)
    ) {
      try {
        const content =
          compressionMethod === 0
            ? rawData
            : compressionMethod === 8
              ? inflateRawSync(rawData)
              : null;
        if (content) entries.set(fileName, content);
      } catch {
        // تجاهل إدخال تالف في الأرشيف
      }
    }

    offset = dataEnd;
  }

  const docXml = entries.get("word/document.xml")?.toString("utf8") ?? "";
  if (!docXml) return "";

  const withBreaks = docXml
    .replace(/<w:tab\s*\/?>/g, " | ")
    .replace(/<w:br\s*\/?>/g, "\n")
    .replace(/<\/w:tc>/g, " | ")
    .replace(/<\/w:tr>/g, "\n")
    .replace(/<\/w:p>/g, "\n");

  const stripped = decodeXmlEntities(withBreaks.replace(/<[^>]+>/g, " "));
  return stripped
    .split("\n")
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .filter(Boolean)
    .join("\n")
    .slice(0, MAX_DOCX_TEXT_CHARS);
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

    const rawBase64 = body.fileBase64 ?? body.imageBase64 ?? "";
    const rawMime = (body.mimeType ?? body.imageMimeType ?? "")
      .toLowerCase()
      .trim();
    const fileName = (body.fileName ?? "").toLowerCase().trim();

    const cleanBase64 = rawBase64 ? normalizeBase64(rawBase64) : "";
    const hasFile = Boolean(cleanBase64);

    let fileBuffer: Buffer | null = null;
    if (hasFile) {
      fileBuffer = Buffer.from(cleanBase64, "base64");
      if (!fileBuffer.length) {
        return NextResponse.json(
          { error: "الملف المرفق فارغ أو تالف." },
          { status: 400 }
        );
      }
      if (fileBuffer.byteLength > MAX_FILE_BYTES) {
        return NextResponse.json(
          { error: "حجم الملف يتجاوز الحد الأقصى المسموح (8 ميجابايت)." },
          { status: 400 }
        );
      }
    }

    const isPdf = rawMime === "application/pdf" || fileName.endsWith(".pdf");
    const isDocx = DOCX_MIME_TYPES.has(rawMime) || fileName.endsWith(".docx");
    const isImage =
      ALLOWED_IMAGE_MIME_TYPES.has(rawMime) ||
      /\.(jpe?g|png|webp)$/.test(fileName);

    if (hasFile && !isPdf && !isDocx && !isImage) {
      return NextResponse.json(
        {
          error:
            "صيغة الملف غير مدعومة. استخدم JPG أو PNG أو WEBP أو PDF أو Word (DOCX).",
        },
        { status: 400 }
      );
    }

    let docxExtractedText = "";
    if (hasFile && isDocx && fileBuffer) {
      docxExtractedText = extractDocxText(fileBuffer);
      if (!docxExtractedText) {
        return NextResponse.json(
          {
            error:
              "تعذر قراءة نص ملف Word (DOCX). تأكد أنه غير محمي بكلمة مرور أو احفظه كـ PDF.",
          },
          { status: 400 }
        );
      }
    }

    if (!rawPrompt && !body.mealsCount && !hasFile) {
      return NextResponse.json(
        {
          error:
            "أدخل نص الطلب أو عدد وجبات الإعاشة أو ارفع صورة/PDF/Word للقائمة.",
        },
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

    const auditInstruction =
      "دقق الملف المرفق محاسبياً وفنياً: استخرج كل الأصناف حتى لو لم تكن في الكتالوج ضمن extractedItems، تحقق من وضوح الأرقام، تطابق (الكمية × السعر) إن وجد، ضريبة القيمة المضافة 15%، أي أصناف ناقصة أو غير مقروءة، وأدرج invoiceSubtotal وملاحظات التدقيق والتحذيرات في الحقول المناسبة داخل JSON.";

    const baseText = body.mealsCount
      ? `احسب طلب مطبخ إعاشة لعدد ${body.mealsCount} وجبة (${body.mealType || "أرز ودجاج"}). ${rawPrompt}`
      : rawPrompt ||
        "استخرج الأصناف والكميات والوحدات من الملف المرفق ودققها.";

    const finalText = docxExtractedText
      ? `${baseText}\n\n${auditInstruction}\n\nمحتوى ملف Word (${body.fileName || "document.docx"}):\n${docxExtractedText}`
      : hasFile
        ? `${baseText}\n\n${auditInstruction}`
        : baseText;

    const parts: Array<
      | { text: string }
      | { inlineData: { mimeType: string; data: string } }
    > = [{ text: finalText }];

    if (hasFile && isImage) {
      const imageMime =
        rawMime === "image/jpg" || !rawMime ? "image/jpeg" : rawMime;
      parts.push({
        inlineData: {
          mimeType: imageMime,
          data: cleanBase64,
        },
      });
    } else if (hasFile && isPdf) {
      parts.push({
        inlineData: {
          mimeType: "application/pdf",
          data: cleanBase64,
        },
      });
    }

    const geminiUrl = `[https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=$](https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=$){encodeURIComponent(apiKey)}`;

    const response = await fetch(geminiUrl, {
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
    });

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

    const parsed = JSON.parse(
      extractJsonObject(textOutput)
    ) as Partial<SmartOrderResponse> & {
      invoiceSubtotal?: number;
      warnings?: string[];
    };

    const categoryByQuery = new Map<string, SmartOrderCategory>();
    if (Array.isArray(parsed.items)) {
      for (const item of parsed.items) {
        if (item?.searchQuery) {
          categoryByQuery.set(
            item.searchQuery.trim().toLowerCase(),
            normalizeCategory(item.category, item.searchQuery)
          );
        }
      }
    }

    const rawItems: ExtractedInvoiceItem[] = Array.isArray(parsed.extractedItems)
      ? parsed.extractedItems
      : Array.isArray(parsed.items)
        ? parsed.items.map((item) => ({
            name: item.searchQuery,
            quantity: item.quantity,
            unit: item.unit,
            invoiceUnitPrice: item.price,
            notes: item.notes,
          }))
        : [];

    // TODO: اربطها بمصدر الكتالوج الفعلي في مشروعك (Supabase أو meerzad-data.ts)
    const catalog: CatalogProductLite[] = [];

    const matched = buildMatchedOrderAndAudit({
      extractedItems: rawItems,
      catalog,
      invoiceSubtotal:
        typeof body.invoiceSubtotal === "number"
          ? body.invoiceSubtotal
          : parsed.invoiceSubtotal,
    });

    const mappedItems: SmartOrderItem[] = matched.availableItems.map((item) => {
      const itemName = item.catalogName || item.name;
      const mappedCategory =
        categoryByQuery.get(item.name.trim().toLowerCase()) ??
        normalizeCategory(undefined, itemName);

      return {
        searchQuery: itemName,
        category: mappedCategory,
        quantity: item.quantity,
        unit: normalizeUnit(item.unit),
        price: item.catalogPrice ?? item.invoiceUnitPrice ?? 0,
        notes: item.notes,
      };
    });

    const warnings = Array.isArray(parsed.warnings) ? [...parsed.warnings] : [];
    if (isDocx && docxExtractedText.length >= MAX_DOCX_TEXT_CHARS) {
      warnings.push(
        "تم اقتطاع جزء من ملف Word نظراً لطوله؛ راجع الأصناف النهائية قبل الاعتماد."
      );
    }

    const orderType: SmartOrderResponse["orderType"] =
      parsed.orderType === "catering_calculator" || Boolean(body.mealsCount)
        ? "catering_calculator"
        : "direct_list";

    const summary =
      typeof parsed.summary === "string" && parsed.summary.trim()
        ? parsed.summary.trim()
        : matched.customerMessage;

    const payload: SmartOrderResponse = {
      orderType,
      mealsCount:
        typeof parsed.mealsCount === "number"
          ? parsed.mealsCount
          : body.mealsCount,
      summary,
      items: mappedItems,
      missingInfoQuestions: Array.isArray(parsed.missingInfoQuestions)
        ? parsed.missingInfoQuestions
        : [],
      extractedItems: rawItems,
      availableItems: matched.availableItems,
      unavailableItems: matched.unavailableItems,
      audit: matched.audit,
      customerMessage: matched.customerMessage,
      warnings,
      sourceType: isPdf
        ? "pdf"
        : isDocx
          ? "docx"
          : isImage
            ? "image"
            : "text",
    };

    return NextResponse.json(payload, { status: 200 });
  } catch (error) {
    console.error("smart-order error:", error);
    const details = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
      { error: "حدث خطأ أثناء معالجة الطلب الذكي.", details },
      { status: 500 }
    );
  }
}
