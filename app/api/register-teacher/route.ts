import { NextResponse } from "next/server";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

export const dynamic = "force-dynamic";

const N8N_REGISTER_TEACHER_WEBHOOK_URL = "https://n8n.epanthiya.com/webhook/register-new-teacher";
const SPREADSHEET_ID = "1iQeY5nyGO2pPU_Romyf3-px0pL9KYDEuJ_yyBu6VglM";

// R2 Client Setup (Uses your existing Vercel R2 Environment Variables)
const r2Client = new S3Client({
  region: "auto",
  endpoint: process.env.R2_ENDPOINT || `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || "",
  },
});

async function uploadToR2Direct(file: File, folder: string, fileNamePrefix: string): Promise<string> {
  const bucketName = process.env.R2_BUCKET_NAME || "";
  const publicUrlBase = (process.env.R2_PUBLIC_URL || "https://pub-your-r2-domain.r2.dev").replace(/\/$/, "");

  if (!bucketName || !process.env.R2_ACCESS_KEY_ID) {
    throw new Error("R2 Environment Variables සකසා නොමැත.");
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  const ext = file.name.split(".").pop() || "jpg";
  const key = `${folder}/${fileNamePrefix}_${Date.now()}.${ext}`;

  await r2Client.send(
    new PutObjectCommand({
      Bucket: bucketName,
      Key: key,
      Body: buffer,
      ContentType: file.type || "application/octet-stream",
    })
  );

  return `${publicUrlBase}/${key}`;
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const accountMode = String(formData.get("mode") || "free").trim(); // "free" or "paid"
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

    // 1. Fetch existing Teachers sheet to calculate next Teacher ID
    let maxId = 496;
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

    // 2. Upload Profile Picture if provided
    let profileUrl = "";
    if (profileFile && profileFile.size > 0) {
      try {
        profileUrl = await uploadToR2Direct(profileFile, "profiles", nextId);
      } catch (uploadErr: any) {
        console.error("Profile Upload Error:", uploadErr);
        // Profile picture optional නිසා error එකක් ආවත් registration එක නවත්වන්නේ නෑ
      }
    }

    // 3. Upload Bank Slip if Paid Mode
    let slipUrl = "";
    if (accountMode === "paid" && slipFile && slipFile.size > 0) {
      try {
        slipUrl = await uploadToR2Direct(slipFile, "slips", `${nextId}_slip`);
      } catch (slipErr: any) {
        console.error("Slip Upload Error:", slipErr);
        return NextResponse.json(
          { success: false, error: `Slip Upload දෝෂයකි: ${slipErr.message || "R2 Upload Failed"}` },
          { status: 500 }
        );
      }
    }

    // 4. Calculate Expiry Date
    const expDateObj = new Date();
    if (accountMode === "paid") {
      expDateObj.setDate(expDateObj.getDate() + planDays);
    } else {
      // Free Preview Account -> Today's date (or 1 day trial)
      expDateObj.setDate(expDateObj.getDate());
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

    // 6. Send to n8n Webhook to save in Google Sheet
    const n8nPayload = {
      teacher_id: nextId,
      teacher_name: teacherName,
      username,
      password,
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
          error: `n8n Webhook දෝෂයකි (Status ${n8nRes.status}): ${errText || "Workflow Active දැයි පරීක්ෂා කරන්න."}`,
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
