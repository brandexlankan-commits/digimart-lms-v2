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
    const match = cell.v.match(/Date\((\d+),(\d+),(\d+)(?:,(\d+),(\d+),(\d+))?\)/);
    if (match) {
      const y = match[1];
      const m = String(Number(match[2]) + 1).padStart(2, "0");
      const d = String(Number(match[3])).padStart(2, "0");
      if (y === "1899" && match[4] !== undefined) {
        if (cell.f) return String(cell.f).trim();
        let h = Number(match[4]);
        const min = String(Number(match[5] || 0)).padStart(2, "0");
        const ampm = h >= 12 ? "PM" : "AM";
        h = h % 12 === 0 ? 12 : h % 12;
        return `${String(h).padStart(2, "0")}:${min} ${ampm}`;
      }
      return `${y}-${m}-${d}`;
    }
  }

  if (cell.f && typeof cell.f === "string" && /\d{1,2}:\d{2}\s*(AM|PM)/i.test(cell.f)) {
    return cell.f.trim();
  }

  return String(cell.v).trim();
}

function normalizeDateStr(raw: string): string {
  if (!raw) return "";
  const s = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;

  // Handle YYYY/MM/DD or YYYY.MM.DD
  const ymdMatch = s.match(/^(\d{4})[\/\-\.](\d{1,2})[\/\-\.](\d{1,2})$/);
  if (ymdMatch) {
    return `${ymdMatch[1]}-${ymdMatch[2].padStart(2, "0")}-${ymdMatch[3].padStart(2, "0")}`;
  }

  // Handle DD/MM/YYYY or MM/DD/YYYY or DD-MM-YYYY
  const dmyMatch = s.match(/^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})$/);
  if (dmyMatch) {
    const p1 = parseInt(dmyMatch[1], 10);
    const p2 = parseInt(dmyMatch[2], 10);
    const year = dmyMatch[3];

    // If first number > 12, it is definitely Day/Month/Year (Sri Lankan standard)
    if (p1 > 12 && p2 <= 12) {
      return `${year}-${String(p2).padStart(2, "0")}-${String(p1).padStart(2, "0")}`;
    }
    // If second number > 12, it is Month/Day/Year (US format)
    if (p2 > 12 && p1 <= 12) {
      return `${year}-${String(p1).padStart(2, "0")}-${String(p2).padStart(2, "0")}`;
    }
    // Both <= 12: default to MM/DD/YYYY (Google Sheets US locale default) unless month > 12
    return `${year}-${String(p1).padStart(2, "0")}-${String(p2).padStart(2, "0")}`;
  }

  // Fallback JS Date parser for text dates like "Dec 25, 2026"
  if (/[a-zA-Z]/.test(s)) {
    const parsed = new Date(s);
    if (!isNaN(parsed.getTime())) {
      const y = parsed.getFullYear();
      const m = String(parsed.getMonth() + 1).padStart(2, "0");
      const d = String(parsed.getDate()).padStart(2, "0");
      return `${y}-${m}-${d}`;
    }
  }

  return s;
}

function buildHeaderMap(cols: any[], rows: any[]) {
  const map: Record<string, number> = {};
  let headerInFirstRow = false;

  cols.forEach((c: any, idx: number) => {
    const label = String(c?.label || "").trim().toLowerCase();
    if (label) {
      map[label] = idx;
    }
  });

  if (Object.keys(map).length === 0 && rows.length > 0) {
    const firstRowCells = rows[0]?.c || [];
    firstRowCells.forEach((cell: any, idx: number) => {
      const val = String(cell?.v || "").trim().toLowerCase();
      if (val) {
        map[val] = idx;
      }
    });
    if (Object.keys(map).length > 0) {
      headerInFirstRow = true;
    }
  }

  const findCol = (keywords: string[], fallback: number): number => {
    for (const kw of keywords) {
      for (const [header, idx] of Object.entries(map)) {
        if (header === kw) return idx;
      }
    }
    for (const kw of keywords) {
      for (const [header, idx] of Object.entries(map)) {
        if (header.includes(kw)) return idx;
      }
    }
    return fallback;
  };

  return { findCol, headerInFirstRow };
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const targetDate = normalizeDateStr(
      searchParams.get("date") || new Date().toISOString().split("T")[0]
    );

    const [poolTable, meetingTable, teacherTable] = await Promise.all([
      fetchSheetTable("Zoom_Pool"),
      fetchSheetTable("Meetings"),
      fetchSheetTable("Teachers"),
    ]);

    // =========================================================================
    // 1. PARSE ZOOM_POOL DYNAMICALLY
    // =========================================================================
    const poolMeta = buildHeaderMap(poolTable.cols, poolTable.rows);
    const pAccIdCol = poolMeta.findCol(["account id", "account_id", "zoom id"], 0);
    const pEmailCol = poolMeta.findCol(["email", "zoom email", "mail"], 1);
    const pPoolTypeCol = poolMeta.findCol(["pool type", "pool_type", "capacity", "plan", "type"], 3);
    const pStatusCol = poolMeta.findCol(["status", "account status"], 4);
    const pExpireCol = poolMeta.findCol(["expire date", "expiry date", "expire_date", "expiry_date", "expire"], 5);

    const accounts: Record<string, any> = {};

    poolTable.rows.forEach((row: any, idx: number) => {
      if (poolMeta.headerInFirstRow && idx === 0) return;
      const accId = getCellValue(row, pAccIdCol);
      if (!accId || accId.toLowerCase().includes("account id")) return;

      let rawEmail = getCellValue(row, pEmailCol);
      let rawPoolType = getCellValue(row, pPoolTypeCol);
      let rawStatus = getCellValue(row, pStatusCol);
      let rawExpire = normalizeDateStr(getCellValue(row, pExpireCol));

      const cells = row?.c || [];
      cells.forEach((_: any, cIdx: number) => {
        if (cIdx === pAccIdCol) return;
        const val = getCellValue(row, cIdx);
        if (!val) return;
        const upper = val.toUpperCase();
        if (val.includes("@") && !rawEmail.includes("@")) {
          rawEmail = val;
        } else if (upper === "ACTIVE" || upper === "INACTIVE" || upper === "BUSY" || upper === "FREE") {
          rawStatus = val;
        } else if (/^\d{3,4}p$/i.test(val) || upper === "WEBINAR") {
          rawPoolType = val;
        } else if (/^\d{4}-\d{2}-\d{2}$/.test(normalizeDateStr(val))) {
          rawExpire = normalizeDateStr(val);
        }
      });

      accounts[accId] = {
        account_id: accId,
        email: rawEmail,
        pool_type: rawPoolType || "100p",
        status: rawStatus,
        expire_date: rawExpire,
        classes: [],
      };
    });

    // =========================================================================
    // 2. PARSE MEETINGS DYNAMICALLY
    // =========================================================================
    const meetMeta = buildHeaderMap(meetingTable.cols, meetingTable.rows);
    const mRowIdCol = meetMeta.findCol(["meeting_id_row", "row id", "id"], 0);
    const mTeacherIdCol = meetMeta.findCol(["teacher id", "teacher_id"], 1);
    const mTopicCol = meetMeta.findCol(["topic", "class name", "title"], 2);
    const mZoomIdCol = meetMeta.findCol(["zoom id", "zoom_id", "meeting id", "meeting_id"], 3);
    const mDateCol = meetMeta.findCol(["date", "meeting date", "start date"], 4);
    const mTimeCol = meetMeta.findCol(["time", "start time", "start_time"], 5);
    const mDurCol = meetMeta.findCol(["duration", "mins"], 6);
    const mAccCol = meetMeta.findCol(["assigned account", "account id", "account_id", "zoom account"], 7);
    const mStatusCol = meetMeta.findCol(["status"], 9);

    meetingTable.rows.forEach((row: any, idx: number) => {
      if (meetMeta.headerInFirstRow && idx === 0) return;

      let mDate = normalizeDateStr(getCellValue(row, mDateCol));
      let assignedAcc = getCellValue(row, mAccCol);

      const cells = row?.c || [];
      if (!assignedAcc || !accounts[assignedAcc]) {
        for (let i = 0; i < cells.length; i++) {
          const v = getCellValue(row, i);
          if (v && accounts[v]) {
            assignedAcc = v;
            break;
          }
        }
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(mDate)) {
        for (let i = 0; i < cells.length; i++) {
          const v = normalizeDateStr(getCellValue(row, i));
          if (/^\d{4}-\d{2}-\d{2}$/.test(v)) {
            mDate = v;
            break;
          }
        }
      }

      if (mDate === targetDate && assignedAcc && accounts[assignedAcc]) {
        let mTime = getCellValue(row, mTimeCol);
        if (!mTime || !/\d{1,2}:\d{2}/.test(mTime)) {
          for (let i = 0; i < cells.length; i++) {
            const v = getCellValue(row, i);
            if (/\d{1,2}:\d{2}\s*(AM|PM)/i.test(v)) {
              mTime = v;
              break;
            }
          }
        }

        accounts[assignedAcc].classes.push({
          meeting_id_row: getCellValue(row, mRowIdCol),
          teacher_id: getCellValue(row, mTeacherIdCol),
          topic: getCellValue(row, mTopicCol),
          zoom_id: getCellValue(row, mZoomIdCol),
          time: mTime,
          duration: getCellValue(row, mDurCol) || "60",
          status: getCellValue(row, mStatusCol) || "SCHEDULED",
        });
      }
    });

    // =========================================================================
    // 3. PARSE TEACHERS DYNAMICALLY (WITH SMART EXPIRY DATE & WHATSAPP SCAN)
    // =========================================================================
    const teachMeta = buildHeaderMap(teacherTable.cols, teacherTable.rows);
    const tIdCol = teachMeta.findCol(["teacher id", "teacher_id"], 0);
    const tNameCol = teachMeta.findCol(["teacher name", "teacher_name", "name"], 1);
    const tUserCol = teachMeta.findCol(["username", "user"], 2);
    const tPassCol = teachMeta.findCol(["password", "pass"], 3);
    const tZoomEmailCol = teachMeta.findCol(["zoom email", "zoom_email", "email"], 4);
    const tZoomStatusCol = teachMeta.findCol(["zoom account status", "zoom_account_status"], 5);
    const tPayStatusCol = teachMeta.findCol(["payment status", "payment_status"], 6);
    const tPkgCol = teachMeta.findCol(["zoom package", "zoom_package", "package"], 7);
    const tPicCol = teachMeta.findCol(["profile picture", "profile_picture_url", "picture"], 8);
    const tHostsCol = teachMeta.findCol(["max concurrent hosts", "max_concurrent_hosts"], 9);
    const tExpCol = teachMeta.findCol(["expiry date", "expire date", "expiry_date", "expire_date", "expire"], 10);
    const tSlipUrlCol = teachMeta.findCol(["slip url", "slip_url"], 12);
    const tSlipStatusCol = teachMeta.findCol(["slip status", "slip_status"], 13);
    const tWhatsappCol = teachMeta.findCol(["whatsapp", "whatsapp number", "phone", "mobile"], 14);

    const teachers: any[] = [];
    teacherTable.rows.forEach((row: any, idx: number) => {
      if (teachMeta.headerInFirstRow && idx === 0) return;
      const tid = getCellValue(row, tIdCol);
      if (!tid || tid.toLowerCase().includes("teacher id")) return;

      let expVal = normalizeDateStr(getCellValue(row, tExpCol));
      let waVal = getCellValue(row, tWhatsappCol) || getCellValue(row, 14) || getCellValue(row, 15);
      let slipUrlVal = getCellValue(row, tSlipUrlCol);

      // Scan row cells if expiry_date didn't resolve to YYYY-MM-DD (e.g. if shifted to col 11)
      const cells = row?.c || [];
      if (!/^\d{4}-\d{2}-\d{2}$/.test(expVal)) {
        for (let i = 0; i < cells.length; i++) {
          const rawCell = getCellValue(row, i);
          const norm = normalizeDateStr(rawCell);
          if (/^\d{4}-\d{2}-\d{2}$/.test(norm)) {
            expVal = norm;
            break;
          }
        }
      }

      // Scan for slip URL if missing in expected col
      if (!slipUrlVal || !slipUrlVal.startsWith("http")) {
        for (let i = 0; i < cells.length; i++) {
          const rawCell = getCellValue(row, i);
          if (rawCell.startsWith("http") && (rawCell.includes("slip") || rawCell.includes("r2.dev") || i >= 11)) {
            slipUrlVal = rawCell;
            break;
          }
        }
      }

      // Scan for Sri Lankan phone number if whatsapp column shifted
      if (!waVal || waVal.replace(/\D/g, "").length < 9) {
        for (let i = 10; i < cells.length; i++) {
          const rawCell = getCellValue(row, i);
          const digits = rawCell.replace(/\D/g, "");
          if ((digits.length === 10 && digits.startsWith("07")) || (digits.length === 11 && digits.startsWith("947")) || (digits.length === 9 && digits.startsWith("7"))) {
            waVal = rawCell;
            break;
          }
        }
      }

      teachers.push({
        teacher_id: tid,
        teacher_name: getCellValue(row, tNameCol),
        username: getCellValue(row, tUserCol),
        password: getCellValue(row, tPassCol),
        zoom_email: getCellValue(row, tZoomEmailCol),
        zoom_account_status: getCellValue(row, tZoomStatusCol),
        payment_status: getCellValue(row, tPayStatusCol),
        zoom_package: getCellValue(row, tPkgCol),
        profile_picture_url: getCellValue(row, tPicCol),
        max_concurrent_hosts: getCellValue(row, tHostsCol),
        expiry_date: /^\d{4}-\d{2}-\d{2}$/.test(expVal) ? expVal : "",
        slip_url: slipUrlVal,
        slip_status: getCellValue(row, tSlipStatusCol),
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
