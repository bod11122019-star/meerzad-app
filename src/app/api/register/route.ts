import { NextResponse } from "next/server";

type VenuePayload = {
  type: "venue";
  venueName?: string;
  venueType?: string;
  districtId?: string;
  districtName?: string;
  contact?: string;
  categories?: string[];
  role?: string;
};

type SupplierPayload = {
  type: "supplier";
  supplierName?: string;
  crNumber?: string;
  supplierType?: string;
  districtId?: string;
  districtName?: string;
  contact?: string;
  catalogFileName?: string | null;
};

type RegisterPayload = VenuePayload | SupplierPayload;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as RegisterPayload;

    if (body?.type === "venue") {
      if (!body.venueName?.trim() || !body.contact?.trim()) {
        return NextResponse.json(
          { ok: false, error: "اسم المنشأة وبيانات التواصل مطلوبة." },
          { status: 400 }
        );
      }

      const referenceId = `VNU-${Date.now().toString().slice(-6)}`;
      return NextResponse.json(
        {
          ok: true,
          referenceId,
          type: "venue",
          message: "تم استلام طلب تسجيل المنشأة بنجاح.",
        },
        { status: 201 }
      );
    }

    if (body?.type === "supplier") {
      if (
        !body.supplierName?.trim() ||
        !body.crNumber?.trim() ||
        !body.contact?.trim()
      ) {
        return NextResponse.json(
          {
            ok: false,
            error: "الاسم التجاري، رقم السجل التجاري، وبيانات التواصل مطلوبة.",
          },
          { status: 400 }
        );
      }

      const referenceId = `SUP-${Date.now().toString().slice(-6)}`;
      return NextResponse.json(
        {
          ok: true,
          referenceId,
          type: "supplier",
          message: "تم استلام طلب اعتماد المورد بنجاح.",
        },
        { status: 201 }
      );
    }

    return NextResponse.json(
      { ok: false, error: "نوع الطلب غير مدعوم." },
      { status: 400 }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "تعذّر قراءة بيانات الطلب." },
      { status: 400 }
    );
  }
}
