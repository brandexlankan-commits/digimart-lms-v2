import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const SPREADSHEET_ID = "1iQeY5nyGO2pPU_Romyf3-px0pL9KYDEuJ_yyBu6VglM";

function getSriLankaToday(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" });
}

async function fetchSheetTable(sheetName: string) {
  const url = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?tqx=out:json&sheet=${encodeURIComponent(sheetName)}&headers=1&nocache=${Date.now()}`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) return { cols: [], rows: [] };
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

function formatTime12Hour(h24: number, min: number): string {
  const ampm = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, "0")}:${String(min).padStart(2, "0")} ${ampm}`;
}

function getCellValue(row: any, colIndex: number): string {
  if (colIndex < 0) return "";
  const cell = row?.c?.[colIndex];
  if (!cell || (cell.v === null && !cell.f) || (cell.v === undefined && !cell.f)) return "";

  if (typeof cell.v === "string" && cell.v.startsWith("Date(")) {
    const match = cell.v.match(/Date\((\d+),(\d+),(\d+)(?:,(\d+),(\d+)(?:,(\d+))?)?\)/);
    if (match) {
      const y = match[1];
      const m = String(Number(match[2]) + 1).padStart(2, "0");
      const d = String(Number(match[3])).padStart(2, "0");
      if (y === "1899" && match[4] !== undefined) {
        return formatTime12Hour(Number(match[4]), Number(match[5] || 0));
      }
      if (match[4] !== undefined) {
        return `${y}-${m}-${d} ${formatTime12Hour(Number(match[4]), Number(match[5] || 0))}`;
      }
      return `${y}-${m}-${d}`;
    }
  }

  // Handle Google Sheets full serial datetime (e.g., 46368.8125)
  if (typeof cell.v === "number" && cell.v >= 20000 && cell.v < 100000) {
    const utcMs = Date.UTC(1899, 11, 30) + Math.round(cell.v * 86400000);
    const dObj = new Date(utcMs);
    const y = dObj.getUTCFullYear();
    const m = String(dObj.getUTCMonth() + 1).padStart(2, "0");
    const d = String(dObj.getUTCDate()).padStart(2, "0");
    const h24 = dObj.getUTCHours();
    const min = dObj.getUTCMinutes();
    if (cell.v % 1 !== 0 || (cell.f && String(cell.f).includes(":"))) {
      return `${y}-${m}-${d} ${formatTime12Hour(h24, min)}`;
    }
    return `${y}-${m}-${d}`;
  }

  if (typeof cell.v === "number" && cell.v > 0 && cell.v < 1 && cell.f && String(cell.f).includes(":")) {
    const totalMins = Math.round(cell.v * 24 * 60);
    const h24 = Math.floor(totalMins / 60) % 24;
    const min = totalMins % 60;
    return formatTime12Hour(h24, min);
  }

  if (cell.v === null || cell.v === undefined) {
    return String(cell.f || "").trim();
  }

  return String(cell.v).trim();
}

function normalizeTimeStr(raw: string): string {
  if (!raw) return "";
  const s = raw.trim();

  const dateAndAmPm = s.match(/^(?:\d{4}[\/\-\.]\d{1,2}[\/\-\.]\d{1,2}|\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{4})[T\s]+(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)/i);
  if (dateAndAmPm) {
    return `${String(parseInt(dateAndAmPm[1], 10)).padStart(2, "0")}:${dateAndAmPm[2]} ${dateAndAmPm[3].toUpperCase()}`;
  }

  const isoTimeMatch = s.match(/^(?:\d{4}[\/\-\.]\d{1,2}[\/\-\.]\d{1,2}|\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{4})[T\s]+(\d{1,2}):(\d{2})/);
  if (isoTimeMatch) {
    return formatTime12Hour(parseInt(isoTimeMatch[1], 10), parseInt(isoTimeMatch[2], 10));
  }

  const ampmMatch = s.match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)$/i);
  if (ampmMatch) {
    const h = parseInt(ampmMatch[1], 10);
    const min = ampmMatch[2];
    const period = ampmMatch[3].toUpperCase();
    return `${String(h).padStart(2, "0")}:${min} ${period}`;
  }

  const h24Match = s.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (h24Match) {
    const h = parseInt(h24Match[1], 10);
    const min = parseInt(h24Match[2], 10);
    if (h >= 0 && h <= 23 && min >= 0 && min <= 59) {
      return formatTime12Hour(h, min);
    }
  }

  return "";
}

function normalizeDateStr(raw: string): string {
  if (!raw) return "";
  const s = raw.trim().split(/[T\s]/)[0];
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;

  const gMatch = raw.match(/Date\((\d+),(\d+),(\d+)/);
  if (gMatch && gMatch[1] !== "1899") {
    return `${gMatch[1]}-${String(Number(gMatch[2]) + 1).padStart(2, "0")}-${String(gMatch[3]).padStart(2, "0")}`;
  }

  const ymdMatch = s.match(/^(\d{4})[\/\-\.](\d{1,2})[\/\-\.](\d{1,2})$/);
  if (ymdMatch) {
    return `${ymdMatch[1]}-${ymdMatch[2].padStart(2, "0")}-${ymdMatch[3].padStart(2, "0")}`;
  }

  const dmyMatch = s.match(/^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})$/);
  if (dmyMatch) {
    const p1 = parseInt(dmyMatch[1], 10);
    const p2 = parseInt(dmyMatch[2], 10);
    const year = dmyMatch[3];

    if (p1 > 12 && p2 <= 12) {
      return `${year}-${String(p2).padStart(2, "0")}-${String(p1).padStart(2, "0")}`;
    }
    if (p2 > 12 && p1 <= 12) {
      return `${year}-${String(p1).padStart(2, "0")}-${String(p2).padStart(2, "0")}`;
    }
    return `${year}-${String(p1).padStart(2, "0")}-${String(p2).padStart(2, "0")}`;
  }

  if (/[a-zA-Z]/.test(raw)) {
    const parsed = new Date(raw);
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
    const label = String(c?.label || "").trim().toLowerCase().replace(/_/g, " ");
    if (label) {
      map[label] = idx;
    }
  });

  if (Object.keys(map).length === 0 && rows.length > 0) {
    const firstRowCells = rows[0]?.c || [];
    firstRowCells.forEach((cell: any, idx: number) => {
      const val = String(cell?.v || "").trim().toLowerCase().replace(/_/g, " ");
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
      const normKw = kw.toLowerCase().replace(/_/g, " ");
      for (const [header, idx] of Object.entries(map)) {
        if (header === normKw) return idx;
      }
    }
    for (const kw of keywords) {
      const normKw = kw.toLowerCase().replace(/_/g, " ");
      for (const [header, idx] of Object.entries(map)) {
        if (header.includes(normKw)) return idx;
      }
    }
    return fallback;
  };

  return { findCol, headerInFirstRow, map };
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const targetDate = normalizeDateStr(
      searchParams.get("date") || getSriLankaToday()
    );

    const [poolTable, pool300Table, meetingTable, teacherTable] = await Promise.all([
      fetchSheetTable("Zoom_Pool"),
      fetchSheetTable("Zoom_Pool_300").catch(() => ({ cols: [], rows: [] })),
      fetchSheetTable("Meetings"),
      fetchSheetTable("Teachers"),
    ]);

    // =========================================================================
    // 1. PARSE ZOOM_POOL & ZOOM_POOL_300 DYNAMICALLY
    // =========================================================================
    const accounts: Record<string, any> = {};
    const accountLookupByLower: Record<string, string> = {};

    const parsePoolTable = (table: { cols: any[]; rows: any[] }, defaultPoolType: string) => {
      if (!table || !Array.isArray(table.rows) || table.rows.length === 0) return;
      const poolMeta = buildHeaderMap(table.cols, table.rows);
      const pAccIdCol = poolMeta.findCol(["account id", "zoom id"], 0);
      const pEmailCol = poolMeta.findCol(["email", "zoom email", "mail"], 1);
      const pPoolTypeCol = poolMeta.findCol(["pool type", "capacity", "plan"], -1);
      const pStatusCol = poolMeta.findCol(["status", "account status"], 4);
      const pExpireCol = poolMeta.findCol(["expire date", "expiry date", "expire"], 5);

      table.rows.forEach((row: any, idx: number) => {
        if (poolMeta.headerInFirstRow && idx === 0) return;
        const accId = getCellValue(row, pAccIdCol).trim();
        if (!accId || accId.toLowerCase().includes("account id")) return;

        let rawEmail = getCellValue(row, pEmailCol);
        let rawPoolType = pPoolTypeCol >= 0 ? getCellValue(row, pPoolTypeCol) : "";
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
          } else if (/^\d{3,4}p$/i.test(val) || upper === "WEBINAR" || upper === "PRO") {
            rawPoolType = val;
          } else if (/^\d{4}-\d{2}-\d{2}$/.test(normalizeDateStr(val))) {
            rawExpire = normalizeDateStr(val);
          }
        });

        if (rawPoolType.length > 15) rawPoolType = defaultPoolType;

        accounts[accId] = {
          account_id: accId,
          email: rawEmail,
          pool_type: rawPoolType || defaultPoolType,
          status: rawStatus,
          expire_date: rawExpire,
          classes: [],
        };
        accountLookupByLower[accId.toLowerCase()] = accId;
      });
    };

    parsePoolTable(poolTable, "100p");
    parsePoolTable(pool300Table, "300p");

    // =========================================================================
    // 2. PARSE MEETINGS DYNAMICALLY
    // =========================================================================
    const meetMeta = buildHeaderMap(meetingTable.cols, meetingTable.rows);
    const mRowIdCol = meetMeta.findCol(["meeting id row", "row id", "id"], 0);
    const mTeacherIdCol = meetMeta.findCol(["teacher id"], 1);
    const mTopicCol = meetMeta.findCol(["topic", "class name", "title"], 2);
    const mZoomIdCol = meetMeta.findCol(["zoom id", "meeting id"], 5);
    const mDateCol = meetMeta.findCol(["start time", "date", "meeting date", "start date"], 3);
    const mTimeCol = meetMeta.findCol(["time", "start time"], 3);
    const mDurCol = meetMeta.findCol(["duration", "mins"], 4);
    const mAccCol = meetMeta.findCol(["assigned account", "account id", "zoom account"], 10);
    const mStatusCol = meetMeta.findCol(["status"], 11);

    const debugLastRows: any[] = [];

    meetingTable.rows.forEach((row: any, idx: number) => {
      if (meetMeta.headerInFirstRow && idx === 0) return;

      const cells = row?.c || [];
      let mDate = normalizeDateStr(getCellValue(row, mDateCol));
      const rawAcc = getCellValue(row, mAccCol).trim();
      let canonicalAcc = accountLookupByLower[rawAcc.toLowerCase()] || "";

      // Scan all cells if account not found in primary column
      if (!canonicalAcc) {
        for (let i = 0; i < cells.length; i++) {
          const v = getCellValue(row, i).trim().toLowerCase();
          if (v && accountLookupByLower[v]) {
            canonicalAcc = accountLookupByLower[v];
            break;
          }
        }
      }

      // Scan all cells if date not valid YYYY-MM-DD in primary column
      if (!/^\d{4}-\d{2}-\d{2}$/.test(mDate)) {
        for (let i = 0; i < cells.length; i++) {
          const v = normalizeDateStr(getCellValue(row, i));
          if (/^\d{4}-\d{2}-\d{2}$/.test(v)) {
            mDate = v;
            break;
          }
        }
      }

      if (idx >= meetingTable.rows.length - 5) {
        debugLastRows.push({
          idx,
          mDate,
          targetDate,
          rawAcc,
          canonicalAcc,
          rawCells: cells.map((c: any) => (c ? { v: c.v, f: c.f } : null)),
        });
      }

      if (mDate === targetDate && canonicalAcc && accounts[canonicalAcc]) {
        // Start Time
        let mTime = mTimeCol >= 0 ? normalizeTimeStr(getCellValue(row, mTimeCol)) : "";
        if (!mTime) {
          for (let i = 0; i < cells.length; i++) {
            const rawVal = getCellValue(row, i);
            if (rawVal.includes(":")) {
              const parsedT = normalizeTimeStr(rawVal);
              if (parsedT) {
                mTime = parsedT;
                break;
              }
            }
          }
        }

        // Duration
        let mDuration = mDurCol >= 0 ? getCellValue(row, mDurCol) : "";
        if (!/^\d{2,3}$/.test(mDuration)) {
          for (let i = 4; i < cells.length; i++) {
            const rawVal = getCellValue(row, i);
            const num = Number(rawVal);
            if (/^\d{2,3}$/.test(rawVal) && num >= 15 && num <= 960) {
              mDuration = rawVal;
              break;
            }
          }
        }

        // Status Detection
        let mStatus = mStatusCol >= 0 ? getCellValue(row, mStatusCol).trim() : "";
        const rowStatuses: string[] = [];
        for (let i = 3; i < cells.length; i++) {
          const val = getCellValue(row, i).trim().toUpperCase();
          if (
            val === "ENDED" ||
            val === "CANCELLED" ||
            val === "EARLY_ENDED" ||
            val === "ENDED_EARLY" ||
            val === "STARTED" ||
            val === "LIVE" ||
            val === "SCHEDULED" ||
            val.includes("EARLY")
          ) {
            rowStatuses.push(val);
          }
        }

        if (rowStatuses.includes("ENDED")) {
          mStatus = "ENDED";
        } else if (rowStatuses.includes("CANCELLED")) {
          mStatus = "CANCELLED";
        } else if (!mStatus && rowStatuses.length > 0) {
          mStatus = rowStatuses[rowStatuses.length - 1];
        }

        // Separate meeting_id_row ("meet_...") vs numeric Zoom ID
        let rowIdVal = getCellValue(row, mRowIdCol);
        let zoomIdVal = getCellValue(row, mZoomIdCol);

        for (let i = 0; i < cells.length; i++) {
          const v = getCellValue(row, i).trim();
          if (v.startsWith("meet_")) {
            rowIdVal = v;
          } else if (/^\d{9,11}$/.test(v.replace(/\s+/g, ""))) {
            zoomIdVal = v.replace(/\s+/g, "");
          }
        }

        accounts[canonicalAcc].classes.push({
          meeting_id_row: rowIdVal || zoomIdVal,
          teacher_id: getCellValue(row, mTeacherIdCol),
          topic: getCellValue(row, mTopicCol),
          zoom_id: zoomIdVal || rowIdVal,
          time: mTime || "N/A",
          duration: mDuration || "60",
          status: mStatus || "SCHEDULED",
        });
      }
    });

    // =========================================================================
    // 3. PARSE TEACHERS DYNAMICALLY
    // =========================================================================
    const teachMeta = buildHeaderMap(teacherTable.cols, teacherTable.rows);
    const tIdCol = teachMeta.findCol(["teacher id"], 0);
    const tNameCol = teachMeta.findCol(["teacher name", "name"], 1);
    const tUserCol = teachMeta.findCol(["username", "user"], 2);
    const tPassCol = teachMeta.findCol(["password", "pass"], 3);
    const tZoomEmailCol = teachMeta.findCol(["zoom email", "email"], 4);
    const tZoomStatusCol = teachMeta.findCol(["zoom account status"], 5);
    const tPayStatusCol = teachMeta.findCol(["payment status"], 6);
    const tPkgCol = teachMeta.findCol(["zoom package", "package"], 7);
    const tPicCol = teachMeta.findCol(["profile picture url", "profile picture", "picture"], 8);
    const tHostsCol = teachMeta.findCol(["max concurrent hosts"], 9);
    const tExpCol = teachMeta.findCol(["expiry date", "expire date", "expire"], 10);
    const tSlipUrlCol = teachMeta.findCol(["slip url", "payment slip"], 12);
    const tSlipStatusCol = teachMeta.findCol(["slip status"], 13);
    const tWhatsappCol = teachMeta.findCol(["whatsapp number", "whatsapp", "phone", "mobile"], 14);

    const teachers: any[] = [];
    teacherTable.rows.forEach((row: any, idx: number) => {
      if (teachMeta.headerInFirstRow && idx === 0) return;
      const tid = getCellValue(row, tIdCol);
      if (!tid || tid.toLowerCase().includes("teacher id")) return;

      const profilePicVal = getCellValue(row, tPicCol);
      let expVal = normalizeDateStr(getCellValue(row, tExpCol));
      let waVal = getCellValue(row, tWhatsappCol);
      let slipUrlVal = getCellValue(row, tSlipUrlCol);
      const slipStatusVal = getCellValue(row, tSlipStatusCol);

      const cells = row?.c || [];

      if (!/^\d{4}-\d{2}-\d{2}$/.test(expVal)) {
        for (let i = 9; i < cells.length; i++) {
          const norm = normalizeDateStr(getCellValue(row, i));
          if (/^\d{4}-\d{2}-\d{2}$/.test(norm)) {
            expVal = norm;
            break;
          }
        }
      }

      if (!slipUrlVal || !slipUrlVal.startsWith("http") || slipUrlVal === profilePicVal) {
        slipUrlVal = "";
        for (let i = 11; i < cells.length; i++) {
          if (i === tPicCol) continue;
          const rawCell = getCellValue(row, i);
          if (rawCell.startsWith("http") && rawCell !== profilePicVal) {
            slipUrlVal = rawCell;
            break;
          }
        }
      }

      if (!waVal || waVal.replace(/\D/g, "").length < 9) {
        for (let i = 11; i < cells.length; i++) {
          const rawCell = getCellValue(row, i);
          const digits = rawCell.replace(/\D/g, "");
          if (
            (digits.length === 10 && digits.startsWith("07")) ||
            (digits.length === 11 && digits.startsWith("947")) ||
            (digits.length === 9 && digits.startsWith("7"))
          ) {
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
        profile_picture_url: profilePicVal,
        max_concurrent_hosts: getCellValue(row, tHostsCol),
        expiry_date: /^\d{4}-\d{2}-\d{2}$/.test(expVal) ? expVal : "",
        slip_url: slipUrlVal,
        slip_status: slipStatusVal,
        whatsapp_number: waVal,
      });
    });

    return NextResponse.json(
      {
        success: true,
        version: "v4-fixed",
        date: targetDate,
        accounts,
        teachers,
        _debug: {
          meetingHeaders: meetMeta.map,
          totalMeetingRows: meetingTable.rows.length,
          last5Rows: debugLastRows,
        },
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
        },
      }
    );
  } catch (error: any) {
    console.error("Admin Pool API Error:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Failed to load admin pool data" },
      { status: 500 }
    );
  }
}
