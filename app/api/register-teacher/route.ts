import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const N8N_REGISTER_TEACHER_WEBHOOK_URL = "https://n8n.epanthiya.com/webhook/register-new-teacher";
const SPREADSHEET_ID = "1iQeY5nyGO2pPU_Romyf3-px0pL9KYDEuJ_yyBu6VglM";

async function uploadViaExistingR2Route(
  origin: string,
  file: File,
  teacherId: string,
  type: "profile" | "slip"
): Promise<string> {
  const uploadForm = new FormData();
  uploadForm.append("file", file);
  uploadForm.append("teacher_id", type === "slip" ? `${teacherId}_slip` : teacherId);
  uploadForm.append("folder", type === "slip" ? "slips" : "profiles");
  uploadForm.append("type", type);

  const res = await fetch(`${origin}/api/admin/upload-r2`, {
    method: "POST",
    body: uploadForm,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok || !data?.url) {
    throw new Error(data?.details || data?.error || `R2 Upload Failed (${res.status})`);
  }

  return String(data.url).trim();
}

export async function POST(request: Request) {
  try {
    const reqUrl = new URL(request.url);
    const origin = reqUrl.origin;

    const formData = await request.formData();
    const accountMode = String(formData.get("mode") || "free").trim();
    const teacherName = String(formData.get("teacher_name") || "").trim();
    const whatsappNumber = String(formData.get("whatsapp_number") || "").trim();
    const planDays = Number(formData.get("plan_days") || 30);
    const profileFile = formData.get("profile_file") as File | null;
    const slipFile = formData.get("slip_file") as File | null;

    if (!teacherName || !whatsappNumber) {
      return NextResponse.json(
        { success: false, error: "කරුණාකර ඔබගේ නම සහ WhatsApp අංකය ඇතුළත් කරන්න." },
        { status: 400 }
      );
    }

    if (accountMode === "paid" && (!slipFile || slipFile.size === 0)) {
      return NextResponse.json(
        { success: false, error: "කරුණාකර Payment Slip එක Upload කරන්න." },
        { status: 400 }
      );
    }

    // 1. Calculate Next Teacher ID from Google Sheet
    let maxId = 575;
    try {
      const sheetRes = await fetch(
        `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?tqx=out:json&sheet=Teachers&nocache=${Date.now()}`,
        { cache: "no-store" }
      );
      if (sheetRes.ok) {
        const text = await sheetRes.text();
        const start = text.indexOf("{");
        const end = text.lastIndexOf("}");
        if (start !== -1 && end !== -1) {
          const parsed = JSON.parse(text.substring(start, end + 1));
          const rows = parsed?.table?.rows || [];
          rows.forEach((row: any) => {
            const tid = String(row?.c?.[0]?.v || "");
            const match = tid.match(/\d+/);
            if (match) {
              const num = parseInt(match[0], 10);
              if (num > maxId) maxId = num;
            }
          });
        }
      }
    } catch (e) {
      console.error("Sheet ID fetch fallback:", e);
    }

    const nextId = `teach_${maxId + 1}`;
    const cleanFirst = teacherName.split(" ")[0].toLowerCase().replace(/[^a-z]/g, "") || "teacher";
    const randomDigits = Math.floor(Math.random() * 90) + 10;
    const username = `${cleanFirst}${randomDigits}`;
    const password = Math.floor(100000 + Math.random() * 900000).toString();

    // 2. Upload Profile Picture via existing /api/admin/upload-r2
    let profileUrl = "";
    if (profileFile && profileFile.size > 0) {
      try {
        profileUrl = await uploadViaExistingR2Route(origin, profileFile, nextId, "profile");
      } catch (uploadErr: any) {
        console.error("Profile Upload Error:", uploadErr);
        return NextResponse.json(
          { success: false, error: `Profile Picture Upload දෝෂයකි: ${uploadErr.message}` },
          { status: 500 }
        );
      }
    }

    // 3. Upload Bank Slip via existing /api/admin/upload-r2 (if Paid Mode)
    let slipUrl = "";
    if (accountMode === "paid" && slipFile && slipFile.size > 0) {
      try {
        slipUrl = await uploadViaExistingR2Route(origin, slipFile, nextId, "slip");
      } catch (slipErr: any) {
        console.error("Slip Upload Error:", slipErr);
        return NextResponse.json(
          { success: false, error: `Payment Slip Upload දෝෂයකි: ${slipErr.message}` },
          { status: 500 }
        );
      }
    }

    // 4. Expiry Date
    const expDateObj = new Date();
    if (accountMode === "paid") {
      expDateObj.setDate(expDateObj.getDate() + planDays);
    }
    const expiryDate = expDateObj.toISOString().split("T")[0];

    // 5. Format WhatsApp Number (947XXXXXXXX)
    const digitsOnly = whatsappNumber.replace(/\D/g, "");
    const formattedWhatsapp =
      digitsOnly.startsWith("0") && digitsOnly.length === 10
        ? "94" + digitsOnly.slice(1)
        : digitsOnly.length === 9 && digitsOnly.startsWith("7")
        ? "94" + digitsOnly
        : digitsOnly;

    // 6. Send to n8n Webhook
    const n8nPayload = {
      teacher_id: nextId,
      teacher_name: teacherName,
      username: username,
      password: password,
      zoom_account_status: "Active",
      payment_status: accountMode === "paid" ? "Paid" : "Unpaid",
      expiry_date: expiryDate,
      profile_picture_url: profileUrl,
      slip_url: slipUrl,
      slip_status: accountMode === "paid" ? "Pending" : "",
      whatsapp_number: formattedWhatsapp,
      max_concurrent_hosts: 1,
      registration_source: "self_welcome_portal",
    };

    const n8nRes = await fetch(N8N_REGISTER_TEACHER_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(n8nPayload),
    });

    if (!n8nRes.ok) {
      const errText = await n8nRes.text().catch(() => "");
      return NextResponse.json(
        {
          success: false,
          error: `n8n Webhook දෝෂයකි (Status ${n8nRes.status}): ${errText}`,
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      credentials: {
        teacher_id: nextId,
        teacher_name: teacherName,
        username,
        password,
        mode: accountMode,
        expiry_date: expiryDate,
      },
    });
  } catch (error: any) {
    console.error("Register Teacher API Error:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Server Error" },
      { status: 500 }
    );
  }
}
