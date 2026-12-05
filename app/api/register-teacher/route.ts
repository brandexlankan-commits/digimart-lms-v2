import { NextResponse } from "next/server";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

export const dynamic = "force-dynamic";

const N8N_SELF_REGISTER_WEBHOOK = "https://n8n.epanthiya.com/webhook/self-register-teacher";
const SPREADSHEET_ID = "1iQeY5nyGO2pPU_Romyf3-px0pL9KYDEuJ_yyBu6VglM";

function formatSriLankaWhatsApp(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("94") && digits.length === 11) return digits;
  if (digits.startsWith("0") && digits.length === 10) return "94" + digits.slice(1);
  if (digits.length === 9 && digits.startsWith("7")) return "94" + digits;
  return digits;
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const teacherName = String(formData.get("teacher_name") || "").trim();
    const rawWhatsapp = String(formData.get("whatsapp_number") || "").trim();
    const mode = String(formData.get("mode") || "PAID").trim().toUpperCase(); // "PAID" or "PREVIEW"
    const packageType = String(formData.get("package_type") || "30_days").trim();
    const profileFile = formData.get("profile_pic") as File | null;
    const slipFile = formData.get("slip_file") as File | null;

    if (!teacherName || !rawWhatsapp) {
      return NextResponse.json({ error: "නම සහ WhatsApp අංකය අනිවාර්ය වේ." }, { status: 400 });
    }

    const whatsappNumber = formatSriLankaWhatsApp(rawWhatsapp);
    if (whatsappNumber.length < 11) {
      return NextResponse.json({ error: "වලංගු WhatsApp දුරකථන අංකයක් ඇතුළත් කරන්න (උදා: 0771234567)." }, { status: 400 });
    }

    if (mode === "PAID" && (!slipFile || slipFile.size < 10240)) {
      return NextResponse.json({ error: "කරුණාකර වලංගු Bank Slip ඡායාරූපයක් හෝ PDF එකක් Upload කරන්න." }, { status: 400 });
    }

    // 1. Read Teachers sheet to find next teach_XXX ID & avoid duplicate usernames
    let maxNum = 562;
    const existingUsernames = new Set<string>();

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
          for (const row of rows) {
            const cells = row?.c || [];
            const idStr = String(cells[0]?.v || "").trim();
            const userStr = String(cells[2]?.v || "").trim().toLowerCase();
            if (userStr) existingUsernames.add(userStr);
            const match = idStr.match(/teach_(\d+)/i);
            if (match) {
              const num = parseInt(match[1], 10);
              if (num > maxNum) maxNum = num;
            }
          }
        }
      }
    } catch (e) {
      console.error("Failed reading Teachers sheet for next ID:", e);
    }

    const newTeacherId = `teach_${maxNum + 1}`;

    // Generate clean username (e.g. nuwan84) and 6-digit password
    const baseName = teacherName
      .toLowerCase()
      .replace(/[^a-z]/g, "")
      .slice(0, 10) || "teacher";
    let username = `${baseName}${Math.floor(10 + Math.random() * 89)}`;
    while (existingUsernames.has(username)) {
      username = `${baseName}${Math.floor(100 + Math.random() * 899)}`;
    }
    const password = Math.floor(100000 + Math.random() * 900000).toString();

    // 2. Upload Profile Picture & Bank Slip to Cloudflare R2
    let profilePicUrl = "";
    let slipUrl = "";

    const endpoint = process.env.R2_ENDPOINT;
    const accessKeyId = process.env.R2_ACCESS_KEY_ID;
    const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
    const bucketName = process.env.R2_BUCKET_NAME;
    const publicDomain = process.env.R2_PUBLIC_DOMAIN;

    if (endpoint && accessKeyId && secretAccessKey && bucketName && publicDomain) {
      const s3Client = new S3Client({
        region: "auto",
        endpoint,
        credentials: { accessKeyId, secretAccessKey },
      });
      const cleanDomain = publicDomain.endsWith("/") ? publicDomain.slice(0, -1) : publicDomain;

      if (profileFile && profileFile.size > 0) {
        const ext = profileFile.name.split(".").pop() || "jpeg";
        const fileName = `${newTeacherId}-${Date.now()}.${ext}`;
        const buffer = Buffer.from(await profileFile.arrayBuffer());
        await s3Client.send(
          new PutObjectCommand({
            Bucket: bucketName,
            Key: fileName,
            Body: buffer,
            ContentType: profileFile.type || "image/jpeg",
          })
        );
        profilePicUrl = `${cleanDomain}/${fileName}`;
      }

      if (mode === "PAID" && slipFile && slipFile.size > 0) {
        const ext = slipFile.name.split(".").pop() || "jpeg";
        const slipKey = `slips/${newTeacherId}-slip-${Date.now()}.${ext}`;
        const buffer = Buffer.from(await slipFile.arrayBuffer());
        await s3Client.send(
          new PutObjectCommand({
            Bucket: bucketName,
            Key: slipKey,
            Body: buffer,
            ContentType: slipFile.type || "image/jpeg",
          })
        );
        slipUrl = `${cleanDomain}/${slipKey}`;
      }
    }

    // 3. Send to n8n Webhook to append row in Google Sheets (Teachers)
    const paymentStatus = mode === "PAID" ? "PAID" : "UNPAID";
    const slipStatus = mode === "PAID" ? "PENDING" : "";

    const webhookRes = await fetch(N8N_SELF_REGISTER_WEBHOOK, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        teacher_id: newTeacherId,
        teacher_name: teacherName,
        username,
        password,
        zoom_account_status: "Active",
        payment_status: paymentStatus,
        profile_pic_url: profilePicUrl,
        max_concurrent_hosts: "1",
        expire_date: "",
        slip_url: slipUrl,
        slip_status: slipStatus,
        whatsapp_number: whatsappNumber,
        package_type: packageType,
        source: "welcome_landing_page"
      }),
    });

    if (!webhookRes.ok) {
      return NextResponse.json({ error: "ගිණුම සැකසීමේදී දෝෂයක් සිදුවිය. කරුණාකර නැවත උත්සාහ කරන්න." }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      credentials: {
        teacher_id: newTeacherId,
        teacher_name: teacherName,
        username,
        password,
        profile_pic: profilePicUrl,
        payment_status: paymentStatus,
        whatsapp_number: whatsappNumber,
      },
    });
  } catch (error: any) {
    console.error("Self-Registration Error:", error);
    return NextResponse.json({ error: error.message || "Server Error" }, { status: 500 });
  }
}
