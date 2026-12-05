import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const SPREADSHEET_ID = "1iQeY5nyGO2pPU_Romyf3-px0pL9KYDEuJ_yyBu6VglM";

async function fetchSheetTable(sheetName: string) {
  const url = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?tqx=out:json&sheet=${encodeURIComponent(sheetName)}&nocache=${Date.now()}`;
  const res = await fetch(url, { cache: "no-store" });
  const text = await res.text();
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1) return { cols: [], rows: [] };
  const parsed = JSON.parse(text.substring(start, end + 1));
  return {
    cols: parsed?.table?.cols || [],
    rows: parsed?.table?.rows || [],
  };
}

function getCellValue(row: any, colIndex: number): string {
  if (colIndex < 0) return "";
  const cell = row?.c?.[colIndex];
  if (!cell || cell.v === null || cell.v === undefined) return "";
  if (typeof cell.v === "string" && cell.v.startsWith("Date(")) {
    const match = cell.v.match(/Date\((\d+),(\d+),(\d+)\)/);
    if (match) {
      const y = match[1];
      const m = String(Number(match[2]) + 1).padStart(2, "0");
      const d = String(Number(match[3])).padStart(2, "0");
      return `${y}-${m}-${d}`;
    }
  }
  return String(cell.v).trim();
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const targetDate = searchParams.get("date") || new Date().toISOString().split("T")[0];

    const [poolTable, meetingTable, teacherTable] = await Promise.all([
      fetchSheetTable("Zoom_Pool"),
      fetchSheetTable("Meetings"),
      fetchSheetTable("Teachers"),
    ]);

    const poolRows = poolTable.rows;
    const meetingRows = meetingTable.rows;
    const teacherRows = teacherTable.rows;
    const teacherCols = teacherTable.cols;

    const accounts: Record<string, any> = {};

    // 1. Parse Zoom_Pool
    poolRows.forEach((row: any, idx: number) => {
      const accId = getCellValue(row, 0);
      if (!accId || accId.toLowerCase() === "account id" || idx === 0) return;

      accounts[accId] = {
        account_id: accId,
        email: getCellValue(row, 1),
        pool_type: getCellValue(row, 4) || "100p",
        status: getCellValue(row, 5),
        expire_date: getCellValue(row, 6),
        classes: [],
      };
    });

    // 2. Parse Meetings for targetDate
    meetingRows.forEach((row: any, idx: number) => {
      if (idx === 0) return;
      const mDate = getCellValue(row, 4);
      const assignedAcc = getCellValue(row, 7);
      if (mDate === targetDate && assignedAcc && accounts[assignedAcc]) {
        accounts[assignedAcc].classes.push({
          meeting_id_row: getCellValue(row, 0),
          teacher_id: getCellValue(row, 1),
          topic: getCellValue(row, 2),
          zoom_id: getCellValue(row, 3),
          time: getCellValue(row, 5),
          duration: getCellValue(row, 6) || "60",
          status: getCellValue(row, 9) || "SCHEDULED",
        });
      }
    });

    // Detect dynamic header indices in Teachers sheet if headers exist
    let whatsappColIdx = 14;
    let passwordColIdx = 3;
    if (Array.isArray(teacherCols) && teacherCols.length > 0) {
      teacherCols.forEach((c: any, i: number) => {
        const lbl = String(c?.label || "").trim().toLowerCase();
        if (lbl.includes("whatsapp") || lbl.includes("phone") || lbl.includes("mobile")) {
          whatsappColIdx = i;
        }
        if (lbl === "password") {
          passwordColIdx = i;
        }
      });
    }

    // 3. Parse Teachers (Including Password & WhatsApp Number)
    const teachers: any[] = [];
    teacherRows.forEach((row: any, idx: number) => {
      const tid = getCellValue(row, 0);
      if (!tid || tid.toLowerCase() === "teacher id" || idx === 0) return;

      // Also check row 0 labels if gviz placed headers in first row
      const waVal = getCellValue(row, whatsappColIdx) || getCellValue(row, 14) || getCellValue(row, 15);

      teachers.push({
        teacher_id: tid,
        teacher_name: getCellValue(row, 1),
        username: getCellValue(row, 2),
        password: getCellValue(row, passwordColIdx),
        zoom_email: getCellValue(row, 4),
        zoom_account_status: getCellValue(row, 5),
        payment_status: getCellValue(row, 6),
        zoom_package: getCellValue(row, 7),
        profile_picture_url: getCellValue(row, 8),
        max_concurrent_hosts: getCellValue(row, 9),
        expiry_date: getCellValue(row, 10) || getCellValue(row, 11),
        slip_url: getCellValue(row, 12),
        slip_status: getCellValue(row, 13),
        whatsapp_number: waVal,
      });
    });

    return NextResponse.json({
      success: true,
      date: targetDate,
      accounts,
      teachers,
    });
  } catch (error: any) {
    console.error("Admin Pool API Error:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Failed to load admin pool data" },
      { status: 500 }
    );
  }
}
