"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

// 🎯 Live n8n Production Webhook URLs
const N8N_FORCE_END_WEBHOOK_URL = "https://n8n.epanthiya.com/webhook/admin-force-end";
const N8N_UPDATE_TEACHER_WEBHOOK_URL = "https://n8n.epanthiya.com/webhook/admin-update-teacher";
const N8N_REGISTER_TEACHER_WEBHOOK_URL = "https://n8n.epanthiya.com/webhook/register-new-teacher";
const N8N_CHECK_ZOOM_PRO_WEBHOOK_URL = "https://n8n.epanthiya.com/webhook/check-zoom-pro-status";

function getSriLankaToday(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" });
}

function getSriLankaNow(): Date {
  return new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Colombo" }));
}

interface SlotMeeting {
  teacher_id: string;
  topic: string;
  time: string;
  duration: number | string;
  zoom_id: string;
  meeting_id_row?: string;
  status?: string;
  Status?: string;
  startTimestamp?: number;
  endTimestamp?: number;
  bufferedStartTimestamp?: number;
  bufferedEndTimestamp?: number;
}

interface PoolAccountInfo {
  account_id: string;
  pool_type: string;
  status?: string;
  Status?: string;
  account_status?: string;
  expire_date?: string;
  expiry_date?: string;
  "Expire Date"?: string;
  email?: string;
  classes: SlotMeeting[];
}

interface PoolData {
  [accId: string]: PoolAccountInfo;
}

interface TeacherExpiry {
  teacher_id: string;
  teacher_name: string;
  username?: string;
  password?: string;
  expiry_date: string;
  payment_status?: string;
  slip_status?: string;
  Slip_Status?: string;
  "Slip Status"?: string;
  slip_url?: string;
  Slip_URL?: string;
  "Slip URL"?: string;
  last_slip_url?: string;
  slip_uploaded_at?: string;
  whatsapp_number?: string;
}

interface ZoomProCheckReport {
  checked_at: string;
  total_checked: number;
  active_count: number;
  deactivated_count: number;
  urgent_reactivate_count?: number;
  error_count: number;
  active_accounts: Array<{
    account_id: string;
    email?: string;
    expire_date?: string;
    plan?: string;
    previous_status?: string;
  }>;
  deactivated_accounts: Array<{
    account_id: string;
    email?: string;
    expire_date?: string;
    plan?: string;
    previous_status?: string;
    has_scheduled_classes?: boolean;
    upcoming_count?: number;
    upcoming_meetings?: Array<{
      meeting_id: string;
      topic: string;
      start_time: string;
    }>;
  }>;
  error_accounts?: Array<{
    account_id: string;
    error: string;
    previous_status?: string;
  }>;
}

export default function AdminPoolPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"pool" | "ending_schedule" | "bank_slips" | "expirations" | "teachers_directory" | "zoom_accounts" | "register">("pool");
  const [selectedDate, setSelectedDate] = useState(() => getSriLankaToday());
  const [poolData, setPoolData] = useState<PoolData>({});
  const [teachersList, setTeachersList] = useState<TeacherExpiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // 🎯 Availability Forecast Controls & Dropdown State
  const [forecastDurationMins, setForecastDurationMins] = useState<number>(120);
  const [expandedForecastIdx, setExpandedForecastIdx] = useState<number | null>(0);
  const [copiedEmailText, setCopiedEmailText] = useState<string | null>(null);

  // Expirations Tab States
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<"all" | "expired" | "soon" | "active" | "unpaid" | "paid" | "need_reminder" | "reminded" | "has_slip">("all");

  // Teachers Directory Tab States
  const [dirSearchTerm, setDirSearchTerm] = useState("");
  const [revealedPasswords, setRevealedPasswords] = useState<Record<string, boolean>>({});
  const [copiedWelcomeId, setCopiedWelcomeId] = useState<string | null>(null);
  const [copiedPassId, setCopiedPassId] = useState<string | null>(null);

  // Bank Slips Tab States
  const [slipSubTab, setSlipSubTab] = useState<"pending" | "approved" | "rejected" | "dismissed">("pending");
  const [slipSearchTerm, setSlipSearchTerm] = useState("");
  const [slipModalTeacher, setSlipModalTeacher] = useState<TeacherExpiry | null>(null);

  // Ending Schedule Tab States
  const [timelineSearch, setTimelineSearch] = useState("");
  const [timelineStatusFilter, setTimelineStatusFilter] = useState<"ALL" | "STARTED" | "SCHEDULED">("ALL");

  // Zoom Accounts Tab States
  const [zoomSearchTerm, setZoomSearchTerm] = useState("");
  const [zoomFilterType, setZoomFilterType] = useState<"all" | "expired" | "soon" | "active" | "inactive">("all");
  const [copiedZoomAccId, setCopiedZoomAccId] = useState<string | null>(null);
  const [isCheckingZoomPro, setIsCheckingZoomPro] = useState(false);
  const [zoomProReport, setZoomProReport] = useState<ZoomProCheckReport | null>(null);

  // Copy Feedback States
  const [copiedTeacherId, setCopiedTeacherId] = useState<string | null>(null);
  const [copiedIdOnly, setCopiedIdOnly] = useState<string | null>(null);
  const [copiedUsername, setCopiedUsername] = useState<string | null>(null);

  // Reminded Teachers Set
  const [remindedTeacherIds, setRemindedTeacherIds] = useState<string[]>([]);

  // Action Loading States
  const [endingMeetingId, setEndingMeetingId] = useState<string | null>(null);
  const [savingTeacherId, setSavingTeacherId] = useState<string | null>(null);

  // 🎯 Registration Tab States
  const [regName, setRegName] = useState("");
  const [regWhatsapp, setRegWhatsapp] = useState("");
  const [regPackageDays, setRegPackageDays] = useState<15 | 30>(30);
  const [regFile, setRegFile] = useState<File | null>(null);
  const [regPreview, setRegPreview] = useState("");
  const [regGeneratedId, setRegGeneratedId] = useState("");
  const [regUsername, setRegUsername] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regMessage, setRegMessage] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);

  useEffect(() => {
    const today = getSriLankaToday();
    setSelectedDate(today);
    fetchPoolData(today);

    try {
      const storedReminded = localStorage.getItem(`digimart_reminded_${today}`);
      if (storedReminded) setRemindedTeacherIds(JSON.parse(storedReminded));
    } catch (e) {
      console.error("Failed to load reminded state:", e);
    }
  }, []);

  const fetchPoolData = async (dateStr: string) => {
    setLoading(true);
    setFetchError(null);
    try {
      const res = await fetch(`/api/admin/pool?date=${dateStr}&t=${Date.now()}`, {
        cache: "no-store",
        headers: {
          "Cache-Control": "no-cache, no-store, must-revalidate",
          "Pragma": "no-cache"
        }
      });
      if (res.ok) {
        const data = await res.json();
        setPoolData(data?.accounts || {});

        if (Array.isArray(data?.teachers)) {
          setTeachersList(data.teachers);
        } else if (data?.teachersList && Array.isArray(data.teachersList)) {
          setTeachersList(data.teachersList);
        }
      } else {
        setFetchError(`දත්ත ලබාගැනීමට නොහැකි විය (Server Status: ${res.status}).`);
      }
    } catch (err: any) {
      console.error("Fetch pool error:", err);
      setFetchError("සේවාදායකය සමඟ සම්බන්ධ විය නොහැක. කරුණාකර Reload කරන්න.");
    } finally {
      setLoading(false);
    }
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDate = e.target.value;
    setSelectedDate(newDate);
    fetchPoolData(newDate);
  };

  const isAccountActive = (accInfo?: PoolAccountInfo) => {
    if (!accInfo) return false;
    const rawStatus = String(
      accInfo.status ||
      accInfo.Status ||
      accInfo.account_status ||
      ""
    ).trim().toUpperCase();
    return rawStatus === "ACTIVE";
  };

  const getTeacherSlipUrl = (t?: TeacherExpiry | null) => {
    if (!t) return "";
    const url = t.slip_url || (t as any)["Slip URL"] || (t as any).Slip_URL || t.last_slip_url || "";
    return typeof url === "string" ? url.trim() : "";
  };

  const getTeacherSlipStatus = (t?: TeacherExpiry | null) => {
    if (!t) return "PENDING";
    const status = t.slip_status || (t as any)["Slip Status"] || (t as any).Slip_Status || "";
    const clean = String(status).trim().toUpperCase();
    return clean || "PENDING";
  };

  const formatWhatsAppPhone = (rawNum?: string) => {
    const digits = String(rawNum || "").replace(/\D/g, "");
    if (!digits) return "";
    if (digits.startsWith("0") && digits.length === 10) return "94" + digits.slice(1);
    if (digits.length === 9 && digits.startsWith("7")) return "94" + digits;
    return digits;
  };

  const handleLoginAsTeacher = (t: TeacherExpiry) => {
    try {
      localStorage.setItem("teacher_id", t.teacher_id);
      localStorage.setItem("teacher_name", t.teacher_name);
      if (t.username) localStorage.setItem("teacher_username", t.username);
      window.open("/dashboard", "_blank");
    } catch (e) {
      console.error("Failed to impersonate teacher:", e);
    }
  };

  const handleUpdateTeacher = async (
    teacherId: string,
    updates: { expiry_date?: string; payment_status?: string; slip_status?: string }
  ) => {
    setSavingTeacherId(teacherId);

    setTeachersList((prev) =>
      prev.map((t) => (t.teacher_id === teacherId ? { ...t, ...updates } : t))
    );

    try {
      const targetTeacher = teachersList.find((t) => t.teacher_id === teacherId);
      const payload = {
        teacher_id: teacherId,
        teacher_name: targetTeacher?.teacher_name || "",
        username: targetTeacher?.username || "",
        expiry_date: updates.expiry_date !== undefined ? updates.expiry_date : (targetTeacher?.expiry_date || ""),
        payment_status: updates.payment_status !== undefined ? updates.payment_status : (targetTeacher?.payment_status || "PAID"),
        slip_status: updates.slip_status !== undefined ? updates.slip_status : (getTeacherSlipStatus(targetTeacher) || "Approved"),
      };

      await fetch(N8N_UPDATE_TEACHER_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } catch (err) {
      console.error("Failed to update teacher in sheet:", err);
    } finally {
      setSavingTeacherId(null);
    }
  };

  const handleExtendDays = async (teacher: TeacherExpiry, daysToAdd: number) => {
    let baseDate = getSriLankaNow();
    if (teacher.expiry_date) {
      const currentExp = new Date(teacher.expiry_date);
      if (!isNaN(currentExp.getTime()) && currentExp.getTime() > baseDate.getTime()) {
        baseDate = currentExp;
      }
    }
    baseDate.setDate(baseDate.getDate() + daysToAdd);
    const newExpDate = baseDate.toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" });

    await handleUpdateTeacher(teacher.teacher_id, {
      expiry_date: newExpDate,
      payment_status: "PAID",
      slip_status: "Approved",
    });
    setSlipModalTeacher(null);
  };

  const handleRejectSlip = async (teacher: TeacherExpiry) => {
    if (!confirm(`⚠️ Teacher: ${teacher.teacher_name} (ID: ${teacher.teacher_id}) ගේ Bank Slip එක Reject කිරීමට අවශ්‍ය බව තහවුරු කරන්න.`)) return;

    await handleUpdateTeacher(teacher.teacher_id, {
      payment_status: "UNPAID",
      slip_status: "Rejected",
    });
    setSlipModalTeacher(null);
  };

  const handleDismissSlip = async (teacher: TeacherExpiry) => {
    if (!confirm(`⚠️ මෙම Slip එක පමණක් Dashboard එකෙන් ඉවත් කිරීමට අවශ්‍ය බව තහවුරු කරන්න. (Expiry Date හෝ Payment Status වෙනස් නොවේ)`)) return;

    await handleUpdateTeacher(teacher.teacher_id, {
      slip_status: "Dismissed",
    });
    setSlipModalTeacher(null);
  };

  const handleTogglePaymentStatus = (teacher: TeacherExpiry) => {
    const current = String(teacher.payment_status || "UNPAID").toUpperCase();
    const nextStatus = current === "PAID" ? "UNPAID" : "PAID";
    handleUpdateTeacher(teacher.teacher_id, { payment_status: nextStatus });
  };

  const handleForceEndMeeting = async (meeting: any) => {
    const targetZoomId = String(meeting.zoom_id || "").trim();
    if (!targetZoomId) return;

    setEndingMeetingId(targetZoomId);

    setPoolData((prevData) => {
      const updated = { ...prevData };
      Object.keys(updated).forEach((accKey) => {
        if (updated[accKey]?.classes) {
          updated[accKey].classes = updated[accKey].classes.map((cls) => {
            if (String(cls.zoom_id).trim() === targetZoomId) {
              return { ...cls, status: "ENDED", Status: "ENDED" };
            }
            return cls;
          });
        }
      });
      return updated;
    });

    try {
      await fetch(N8N_FORCE_END_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          zoom_id: targetZoomId,
          meeting_id_row: meeting.meeting_id_row || targetZoomId,
          teacher_id: meeting.teacher_id,
          account_id: meeting.accId,
        }),
      });

      const res = await fetch(`/api/admin/pool?date=${selectedDate}&t=${Date.now()}`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setPoolData(data?.accounts || {});
        if (Array.isArray(data?.teachers) && data.teachers.length > 0) {
          setTeachersList(data.teachers);
        }
      }
    } catch (error) {
      console.error("Failed to update status in background:", error);
    } finally {
      setEndingMeetingId(null);
    }
  };

  const handleFreeSlot = async (meeting: any) => {
    if (meeting.isStillInWindow) {
      const confirmMsg = `⚠️ අවධානයට:\n\nමෙම පන්තියේ නිල කාලසටහන:\n• ආරම්භක වේලාව: ${meeting.time}\n• නියමිත අවසන් වේලාව: ${meeting.scheduledEndTimeStr}\n(කාලසටහන අනුව තව මිනිත්තු ${meeting.minsRemaining}ක් ඉතිරිව ඇත - ගුරුවරයා Interval / Break එකක් ලබා දී තිබිය හැක).\n\nදැන් 'Free Slot' කළහොත් ගුරුවරයාට පන්තිය නැවත ආරම්භ කිරීමට නොහැකි වනු ඇත!\n\nඔබට මෙය සැබවින්ම Free කිරීමට අවශ්‍යද?`;
      if (!confirm(confirmMsg)) return;
    }
    await handleForceEndMeeting(meeting);
  };

  const isMeetingEnded = (m: SlotMeeting) => {
    const rawStatus = String(m.status || m.Status || "").trim().toUpperCase();
    return rawStatus === "ENDED";
  };

  const formatDuration = (totalMinutes: string | number) => {
    const mins = Number(totalMinutes) || 0;
    if (mins <= 0) return "0m";
    const hours = Math.floor(mins / 60);
    const remainingMins = mins % 60;
    if (hours === 0) return `${remainingMins}m`;
    if (remainingMins === 0) return `${hours}h`;
    return `${hours}h ${remainingMins}m`;
  };

  const parseTimeToMinutes = (timeStr?: string) => {
    if (!timeStr) return 0;
    const match = String(timeStr).match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
    if (!match) return 0;

    let hours = parseInt(match[1], 10);
    const minutes = parseInt(match[2], 10);
    const period = match[3]?.toUpperCase();

    if (period === "PM" && hours < 12) hours += 12;
    if (period === "AM" && hours === 12) hours = 0;

    return hours * 60 + minutes;
  };

  const formatMinutesToTime = (mins: number) => {
    const normalizedMins = ((mins % 1440) + 1440) % 1440;
    let h = Math.floor(normalizedMins / 60);
    const m = normalizedMins % 60;
    const ampm = h >= 12 ? "PM" : "AM";
    const displayH = h % 12 === 0 ? 12 : h % 12;
    return `${displayH.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")} ${ampm}`;
  };

  const getDaysRemaining = (expDateStr?: string) => {
    if (!expDateStr) return null;
    const cleanStr = String(expDateStr).trim();
    if (!cleanStr) return null;

    let expDate: Date | null = null;
    if (cleanStr.includes("/")) {
      const parts = cleanStr.split("/");
      if (parts.length === 3) {
        const m = parseInt(parts[0], 10) - 1;
        const d = parseInt(parts[1], 10);
        const y = parseInt(parts[2], 10);
        expDate = new Date(y, m, d);
      }
    } else {
      expDate = new Date(cleanStr);
    }

    if (!expDate || isNaN(expDate.getTime())) return null;

    const today = getSriLankaNow();
    today.setHours(0, 0, 0, 0);
    expDate.setHours(0, 0, 0, 0);

    const diffTime = expDate.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const buildTeacherWelcomeMessage = (t: {
    teacher_id: string;
    teacher_name: string;
    username?: string;
    password?: string;
  }) => {
    return `🎉 ඔබගේ Digimart LMS Control Panel ගිණුම සාර්ථකව සක්‍රීය කරන ලදී! 🚀✨

ගුරුතුමනි / ගුරුතුමියනි (${t.teacher_name}),

ඔබගේ Zoom Profile එක සහ LMS Control Panel එක සාර්ථකව Setup කර ඇත. දැන් ඔබට පහත Login Details භාවිත කර System එකට Log වී ඉතා පහසුවෙන් ඔබගේ Zoom Classes Schedule කරගත හැක.

---

🌐 Login Web Portal: https://lms.epanthiya.com/login

🆔 Teacher ID: ${t.teacher_id}

👤 Username : ${t.username || "N/A"}

🔑 Password: ${t.password || "N/A"}
---

🎥 Control Panel එක භාවිතා කරන ආකාරය (Demo Video):
System එකට Log වී Class Schedule කරන ආකාරය සහ Features භාවිත කරන ආකාරය නරඹන්න:
👉 https://youtu.be/4vaWvjBITII

📌 පහසුවෙන් භාවිතා කරන ආකාරය:
1️⃣ ඉහත Login Link එක ක්ලික් කර Portal එකට යන්න.
2️⃣ ඔබගේ Username සහ Password යොදා Sign In වන්න.
3️⃣ "Schedule Class" වෙත ගොස් තත්පර කිහිපයකින් ඔබගේ Class එක සාදාගන්න!

💡 Special Note: පන්තිය නිමවී පැය 12ක් ඇතුළත එහි Video Recording Link එක ස්වයංක්‍රීයවම ඔබගේ Dashboard එකට ලැබෙන අතර, එතැනින් එක Click එකෙන් Copy කර ළමයින්ට Share කළ හැක.

ලොග් වීමේදී හෝ භාවිතා කිරීමේදී යම් ගැටලුවක් ආවොත් ඕනෑම වෙලාවක මේ Chat එකටම Message එකක් දාන්න! 💬🤝

*අධ්‍යාපනික ක්ෂේත්‍රයේ විශ්වාසනීයම ස්වයංක්‍රීයකරණ සහකරු - Digimart Automation Solutions* 🌐`;
  };

  const buildReminderMessage = (teacherName: string, teacherId: string, daysLeft: number | null) => {
    let daysText = "";
    if (daysLeft === null) {
      daysText = "ලඟදීම Expire වීමට නියමිතව";
    } else if (daysLeft <= 0) {
      daysText = "කාලය ඉකුත් වී (Expired)";
    } else {
      daysText = `තව දින ${daysLeft}කින් අවසන් වීමට`;
    }

    const directPayLink = `https://lms.epanthiya.com/pay?id=${teacherId}`;

    const idMatch = String(teacherId).match(/\d+/);
    const numericTeacherId = idMatch ? parseInt(idMatch[0], 10) : 0;
    const isStandardPriceTier = numericTeacherId > 562;

    const pricingSection = isStandardPriceTier
      ? `📦 *Renewal Packages:*
• 15 Days Extension: *LKR 700*
• 30 Days Extension: *LKR 1,400*`
      : `🎁 *අප සමඟ රැඳී සිටින ගුරුභවතුන්ට සුවිශේෂී මිල අඩු කිරීමක්!* 🎉
Digimart LMS සමඟ අඛණ්ඩව රැඳී සිටින ඔබ වෙනුවෙන්ම, අපගේ සාමාන්‍ය Renewal පැකේජ මිල ගණන් **විශේෂ සහන මිලක් දක්වා අඩු කිරීමට** අපි තීරණය කළෙමු! (විශේෂ Promo Packages යටතේ සේවාව ලබාගත් ගුරුභවතුන්ටද තමන්ගේ එම සහන මිල ගණන් යටතේම කිසිදු මිල වැඩිවීමකින් තොරව Renewal කරගත හැක.)

🔥 *Special Loyalty Renewal Packages (නව අඩු කළ මිල):*
• 15 Days Extension: ~LKR 700~ ➔ *LKR 500 පමණයි!* (රු. 200ක ඉතිරියක්)
• 30 Days Extension: ~LKR 1,400~ ➔ *LKR 1,000 පමණයි!* (රු. 400ක ඉතිරියක්)`;

    return `👋 *Hi ${teacherName}!* (Teacher ID: ${teacherId})

🔔 *Digimart LMS - Package Renewal Reminder*

ඔබගේ Digimart LMS සේවාව ${daysText} පවතින බැවින්, Zoom Classes බාධාවකින් තොරව කරගෙන යාමට පහත විස්තර අනුව Renewal එක සිදු කරගන්න.

${pricingSection}

🏛️ *Bank Details (Bank Transfer / Deposit):*
• Bank: *Sampath Bank*
• Account Name: *S.D.Nuwan Sameera Deshapriya*
• Account No: *1188 5747 0946*
• Branch: *Rambukkana Branch*

🚀 *Instant Activation & Instructions:*
1. මුදල් තැන්පත් කළ පසු රිසිට්පත (Bank Slip - JPG/PNG හෝ PDF) පහත ලින්ක් එකෙන් කෙලින්ම Upload කරන්න.
2. *ස්ලිප් එක දැමූ සැණින් ඔබගේ Account එක Auto-Active (Paid) වේ.*
3. ඔබගේ Zoom Classes පැවැත්වීමට හෝ Login වීමට කිසිදු බාධාවක් නොමැත.
4. ඔබගේ නව Expiry Date එක පැය 24ක් ඇතුළත පද්ධතියේ Verify වී Dashboard එකේ Update වනු ඇත.

👉 *Upload Slip Here:* ${directPayLink}

(නැතහොත් මෙම WhatsApp අංකයට Slip එක එවන්න)

*Thank you for choosing Digimart LMS!* ✨`;
  };

  const markTeacherReminded = (teacherId: string) => {
    setRemindedTeacherIds((prev) => {
      if (!prev.includes(teacherId)) {
        const updated = [...prev, teacherId];
        const today = getSriLankaToday();
        try {
          localStorage.setItem(`digimart_reminded_${today}`, JSON.stringify(updated));
        } catch (e) {
          console.error(e);
        }
        return updated;
      }
      return prev;
    });
  };

  const handleCopyReminder = (teacherName: string, teacherId: string, daysLeft: number | null) => {
    const reminderMsg = buildReminderMessage(teacherName, teacherId, daysLeft);
    navigator.clipboard.writeText(reminderMsg);
    setCopiedTeacherId(teacherId);
    markTeacherReminded(teacherId);

    setTimeout(() => {
      setCopiedTeacherId(null);
    }, 2000);
  };

  const handleOpenWhatsAppWebReminder = (teacher: TeacherExpiry, daysLeft: number | null) => {
    const formattedPhone = formatWhatsAppPhone(teacher.whatsapp_number);
    if (!formattedPhone) return;

    const reminderMsg = buildReminderMessage(teacher.teacher_name, teacher.teacher_id, daysLeft);
    markTeacherReminded(teacher.teacher_id);

    const waWebUrl = `https://web.whatsapp.com/send?phone=${formattedPhone}&text=${encodeURIComponent(reminderMsg)}`;
    window.open(waWebUrl, "_blank", "noopener,noreferrer");
  };

  const handleOpenWhatsAppWebWelcome = (teacher: TeacherExpiry) => {
    const formattedPhone = formatWhatsAppPhone(teacher.whatsapp_number);
    if (!formattedPhone) {
      alert("⚠️ මෙම ගුරුවරයාගේ WhatsApp අංකය ඇතුළත් කර නොමැත.");
      return;
    }

    const welcomeMsg = buildTeacherWelcomeMessage(teacher);
    const waWebUrl = `https://web.whatsapp.com/send?phone=${formattedPhone}&text=${encodeURIComponent(welcomeMsg)}`;
    window.open(waWebUrl, "_blank", "noopener,noreferrer");
  };

  const handleCopyTeacherIdOnly = (teacherId: string) => {
    navigator.clipboard.writeText(String(teacherId));
    setCopiedIdOnly(teacherId);
    setTimeout(() => {
      setCopiedIdOnly(null);
    }, 2000);
  };

  const handleCopyUsername = (username: string) => {
    navigator.clipboard.writeText(String(username));
    setCopiedUsername(username);
    setTimeout(() => {
      setCopiedUsername(null);
    }, 2000);
  };

  const handleCopyPassword = (teacherId: string, password: string) => {
    navigator.clipboard.writeText(String(password));
    setCopiedPassId(teacherId);
    setTimeout(() => {
      setCopiedPassId(null);
    }, 2000);
  };

  const handleCopyFullWelcome = (teacher: TeacherExpiry) => {
    const msg = buildTeacherWelcomeMessage(teacher);
    navigator.clipboard.writeText(msg);
    setCopiedWelcomeId(teacher.teacher_id);
    setTimeout(() => {
      setCopiedWelcomeId(null);
    }, 2000);
  };

  const handleCopyZoomAccountId = (accId: string) => {
    navigator.clipboard.writeText(String(accId));
    setCopiedZoomAccId(accId);
    setTimeout(() => {
      setCopiedZoomAccId(null);
    }, 2000);
  };

  const handleCopyEmailAddress = (email: string) => {
    if (!email) return;
    navigator.clipboard.writeText(email);
    setCopiedEmailText(email);
    setTimeout(() => setCopiedEmailText(null), 1800);
  };

  const handleCheckZoomProStatus = async () => {
    if (isCheckingZoomPro) return;
    setIsCheckingZoomPro(true);
    try {
      const res = await fetch(N8N_CHECK_ZOOM_PRO_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trigger: "admin_dashboard", date: selectedDate }),
      });
      if (!res.ok) {
        throw new Error(`Server status: ${res.status}`);
      }
      const data = await res.json();
      setZoomProReport(data);

      if (Array.isArray(data?.deactivated_accounts) && data.deactivated_accounts.length > 0) {
        const deactivatedIds = new Set(data.deactivated_accounts.map((a: any) => String(a.account_id).trim()));
        setPoolData((prev) => {
          const next = { ...prev };
          Object.keys(next).forEach((k) => {
            if (deactivatedIds.has(k)) {
              next[k] = { ...next[k], status: "", Status: "", account_status: "" };
            }
          });
          return next;
        });
      }
    } catch (err: any) {
      console.error("Pro check failed:", err);
      alert(`❌ Zoom Pro Status පරීක්ෂා කිරීමේදී දෝෂයක් සිදුවිය: ${err.message || "Network Error"}`);
    } finally {
      setIsCheckingZoomPro(false);
    }
  };

  // 🎯 FILTERED EARLY ENDED CLASSES (ONLY LAST 2 HOURS + UPCOMING TODAY)
  const slNow = getSriLankaNow();
  const currentSlMins = slNow.getHours() * 60 + slNow.getMinutes();
  const isTodaySelected = selectedDate === getSriLankaToday();
  const twoHoursAgoMins = currentSlMins - 120;

  const earlyEndedClasses = Object.entries(poolData || {})
    .flatMap(([accId, accInfo]) =>
      (accInfo?.classes || [])
        .filter((m) => {
          const st = String(m.status || m.Status || "").trim().toUpperCase();
          if (!(st === "EARLY_ENDED" || st === "ENDED_EARLY" || st.includes("EARLY"))) {
            return false;
          }
          const startMins = parseTimeToMinutes(m.time);
          const durationMins = Number(m.duration) || 60;
          const endMins = startMins + durationMins;

          if (isTodaySelected && endMins < twoHoursAgoMins) {
            return false;
          }
          return true;
        })
        .map((m) => {
          const startMins = parseTimeToMinutes(m.time);
          const durationMins = Number(m.duration) || 60;
          const endMins = startMins + durationMins;
          const scheduledEndTimeStr = formatMinutesToTime(endMins);

          const isStillInWindow = currentSlMins < endMins;
          const minsRemaining = isStillInWindow ? endMins - currentSlMins : 0;

          return {
            accId,
            poolType: accInfo?.pool_type || "Zoom",
            startMins,
            durationMins,
            endMins,
            scheduledEndTimeStr,
            isStillInWindow,
            minsRemaining,
            ...m,
          };
        })
    )
    .sort((a, b) => a.endMins - b.endMins);

  const activeAccountKeys = Object.keys(poolData || {}).filter((accId) => isAccountActive(poolData[accId]));
  const totalActivePool = activeAccountKeys.length;

  // 🎯 100% ACCURATE FREE ACCOUNTS CALCULATOR + ACCOUNT EMAIL LIST
  const getNextHoursAvailability = () => {
    const currentHour = slNow.getHours();
    const intervals = [];
    const BUFFER_MINS = 60;

    for (let i = 0; i < 6; i++) {
      // i === 0 නම් හරියටම දැන් වෙලාව (currentSlMins) පාවිච්චි කරයි; ඉදිරි පැයවලට අදාළ පැය ආරම්භය ගනී
      const slotStart = i === 0 && isTodaySelected ? currentSlMins : ((currentHour + i) % 24) * 60;

      const testWindowStart = slotStart - BUFFER_MINS;
      const testWindowEnd = slotStart + forecastDurationMins + BUFFER_MINS;

      const freeAccounts: Array<{
        accId: string;
        email: string;
        poolType: string;
        expireDate: string;
      }> = [];

      activeAccountKeys.forEach((accId) => {
        const acc = poolData[accId];
        const classes = acc?.classes || [];

        const hasConflict = classes.some((cls) => {
          if (isMeetingEnded(cls)) return false;

          const cStart = parseTimeToMinutes(cls.time);
          const cDur = Number(cls.duration) || 120;
          const cEnd = cStart + cDur;

          const cBufStart = cStart - BUFFER_MINS;
          const cBufEnd = cEnd + BUFFER_MINS;

          return testWindowStart < cBufEnd && testWindowEnd > cBufStart;
        });

        if (!hasConflict) {
          freeAccounts.push({
            accId,
            email: acc?.email || "No Email Set",
            poolType: acc?.pool_type || "100p",
            expireDate: acc?.expire_date || "",
          });
        }
      });

      const slotHour = (currentHour + i) % 24;
      const startH = slotHour % 12 === 0 ? 12 : slotHour % 12;
      const endH = (slotHour + 1) % 12 === 0 ? 12 : (slotHour + 1) % 12;
      const startAmpm = slotHour >= 12 ? "PM" : "AM";
      const endAmpm = (slotHour + 1) >= 12 && (slotHour + 1) < 24 ? "PM" : "AM";

      const labelTime =
        i === 0 && isTodaySelected
          ? `Now (${formatMinutesToTime(currentSlMins)})`
          : `${startH}:00 ${startAmpm} - ${endH}:00 ${endAmpm}`;

      intervals.push({
        timeRange: labelTime,
        freeCount: freeAccounts.length,
        busyCount: Math.max(0, totalActivePool - freeAccounts.length),
        freeAccounts,
        isCurrent: i === 0,
      });
    }

    return intervals;
  };

  const nextHoursAvailability = getNextHoursAvailability();
  const activeForecastSlot =
    expandedForecastIdx !== null && nextHoursAvailability[expandedForecastIdx]
      ? nextHoursAvailability[expandedForecastIdx]
      : null;

  const allActiveScheduledClasses = Object.entries(poolData || {}).flatMap(([accId, accInfo]) =>
    (accInfo?.classes || [])
      .filter((m) => !isMeetingEnded(m))
      .map((m) => {
        const startM = parseTimeToMinutes(m.time);
        const dur = Number(m.duration) || 60;
        const endM = startM + dur;
        const endStr = formatMinutesToTime(endM);
        const st = String(m.status || m.Status || "").trim().toUpperCase();
        const isStarted = st === "STARTED" || st === "LIVE";

        return {
          ...m,
          accId,
          poolType: accInfo?.pool_type || "100p",
          startM,
          dur,
          endM,
          endStr,
          isStarted,
        };
      })
  );

  const relevantEndMinutes = Array.from(
    new Set(
      allActiveScheduledClasses
        .filter((c) => !isTodaySelected || c.endM >= currentSlMins - 60)
        .map((c) => c.endM)
    )
  ).sort((a, b) => a - b);

  const timelineGroups = relevantEndMinutes.map((endM) => {
    let classes = allActiveScheduledClasses.filter((c) => c.endM === endM);

    if (timelineStatusFilter === "STARTED") {
      classes = classes.filter((c) => c.isStarted);
    } else if (timelineStatusFilter === "SCHEDULED") {
      classes = classes.filter((c) => !c.isStarted);
    }

    if (timelineSearch.trim()) {
      const q = timelineSearch.trim().toLowerCase();
      classes = classes.filter((c) =>
        c.accId.toLowerCase().includes(q) ||
        String(c.teacher_id).toLowerCase().includes(q) ||
        String(c.topic).toLowerCase().includes(q)
      );
    }

    return {
      endM,
      endStr: formatMinutesToTime(endM),
      classes,
    };
  }).filter((g) => g.classes.length > 0);

  const allZoomAccountsList = Object.keys(poolData || {})
    .map((accId) => {
      const acc = poolData[accId];
      const daysLeft = getDaysRemaining(acc.expire_date);
      const isActive = isAccountActive(acc);
      return {
        accId,
        poolType: acc.pool_type || "100p",
        status: isActive ? "ACTIVE" : "INACTIVE",
        expireDate: acc.expire_date || "",
        email: acc.email || "",
        daysLeft,
        classesCount: (acc.classes || []).length,
      };
    })
    .sort((a, b) => {
      const aExpired = a.daysLeft !== null && a.daysLeft <= 0;
      const bExpired = b.daysLeft !== null && b.daysLeft <= 0;
      if (aExpired && !bExpired) return -1;
      if (!aExpired && bExpired) return 1;
      if (aExpired && bExpired) return (a.daysLeft || 0) - (b.daysLeft || 0);

      if (a.daysLeft !== null && b.daysLeft !== null) {
        return a.daysLeft - b.daysLeft;
      }
      if (a.daysLeft === null) return 1;
      if (b.daysLeft === null) return -1;
      return 0;
    });

  const zoomExpiredCount = allZoomAccountsList.filter((a) => a.daysLeft !== null && a.daysLeft <= 0).length;
  const zoomCriticalCount = allZoomAccountsList.filter((a) => a.daysLeft !== null && a.daysLeft > 0 && a.daysLeft <= 3).length;
  const zoomActiveCount = allZoomAccountsList.filter((a) => a.status === "ACTIVE").length;

  const filteredZoomAccounts = allZoomAccountsList.filter((acc) => {
    const q = (zoomSearchTerm || "").trim().toLowerCase();
    if (q) {
      const matches = acc.accId.toLowerCase().includes(q) || acc.email.toLowerCase().includes(q);
      if (!matches) return false;
    }

    if (zoomFilterType === "expired") return acc.daysLeft !== null && acc.daysLeft <= 0;
    if (zoomFilterType === "soon") return acc.daysLeft !== null && acc.daysLeft > 0 && acc.daysLeft <= 3;
    if (zoomFilterType === "active") return acc.status === "ACTIVE";
    if (zoomFilterType === "inactive") return acc.status === "INACTIVE";

    return true;
  });

  const processedTeachers = (teachersList || []).map((t) => {
    const daysLeft = getDaysRemaining(t.expiry_date);
    const isReminded = remindedTeacherIds.includes(String(t.teacher_id));
    const slipUrl = getTeacherSlipUrl(t);
    const slipStatus = getTeacherSlipStatus(t);
    return { ...t, daysLeft, isReminded, slipUrl, slipStatus };
  }).sort((a, b) => {
    if (a.daysLeft === null) return 1;
    if (b.daysLeft === null) return -1;
    return a.daysLeft - b.daysLeft;
  });

  const directoryTeachers = [...(teachersList || [])]
    .sort((a, b) => {
      const numA = parseInt(String(a.teacher_id).replace(/\D/g, ""), 10) || 0;
      const numB = parseInt(String(b.teacher_id).replace(/\D/g, ""), 10) || 0;
      return numB - numA;
    })
    .filter((t) => {
      const q = dirSearchTerm.trim().toLowerCase();
      if (!q) return true;
      return (
        String(t.teacher_id || "").toLowerCase().includes(q) ||
        String(t.teacher_name || "").toLowerCase().includes(q) ||
        String(t.username || "").toLowerCase().includes(q) ||
        String(t.whatsapp_number || "").toLowerCase().includes(q)
      );
    });

  const expiredCount = processedTeachers.filter(t => t.daysLeft !== null && t.daysLeft <= 0).length;
  const needReminderCount = processedTeachers.filter(t => !t.isReminded && (t.daysLeft !== null && t.daysLeft <= 7)).length;

  const teachersWithSlips = processedTeachers.filter(t => Boolean(t.slipUrl));
  const pendingSlips = teachersWithSlips.filter(t => t.slipStatus === "PENDING" || !t.slipStatus);
  const approvedSlipsList = teachersWithSlips.filter(t => t.slipStatus === "APPROVED");
  const rejectedSlipsList = teachersWithSlips.filter(t => t.slipStatus === "REJECTED");
  const dismissedSlipsList = teachersWithSlips.filter(t => t.slipStatus === "DISMISSED");

  const currentSlipsToDisplay =
    slipSubTab === "pending" ? pendingSlips :
    slipSubTab === "approved" ? approvedSlipsList :
    slipSubTab === "rejected" ? rejectedSlipsList :
    dismissedSlipsList;

  const filteredSlips = currentSlipsToDisplay.filter((t) => {
    const q = (slipSearchTerm || "").trim().toLowerCase();
    const id = String(t.teacher_id || "").toLowerCase();
    const idDigits = id.replace(/\D/g, "");
    const name = String(t.teacher_name || "").toLowerCase();
    const user = String(t.username || "").toLowerCase();

    if (/^\d+$/.test(q)) {
      return idDigits === q || id.endsWith(`_${q}`) || id.includes(q);
    }
    return id.includes(q) || name.includes(q) || user.includes(q);
  });

  const filteredTeachers = processedTeachers.filter((t) => {
    const rawQ = (searchTerm || "").trim().toLowerCase();
    if (rawQ) {
      const id = String(t.teacher_id || "").toLowerCase();
      const idDigits = id.replace(/\D/g, "");
      const name = String(t.teacher_name || "").toLowerCase();
      const user = String(t.username || "").toLowerCase();
      const wa = String(t.whatsapp_number || "").toLowerCase();

      const isNumericQuery = /^\d+$/.test(rawQ);
      let matchesSearch = false;
      if (isNumericQuery) {
        matchesSearch = idDigits === rawQ || id.endsWith(`_${rawQ}`) || id.includes(rawQ) || wa.includes(rawQ);
      } else {
        matchesSearch = id.includes(rawQ) || name.includes(rawQ) || user.includes(rawQ) || wa.includes(rawQ);
      }
      if (!matchesSearch) return false;
    }

    if (filterType === "expired") return t.daysLeft !== null && t.daysLeft <= 0;
    if (filterType === "soon") return t.daysLeft !== null && t.daysLeft > 0 && t.daysLeft <= 7;
    if (filterType === "active") return t.daysLeft !== null && t.daysLeft > 7;
    if (filterType === "unpaid") return String(t.payment_status || "UNPAID").toUpperCase() === "UNPAID";
    if (filterType === "paid") return String(t.payment_status || "").toUpperCase() === "PAID";
    if (filterType === "need_reminder") return !t.isReminded && (t.daysLeft !== null && t.daysLeft <= 7);
    if (filterType === "reminded") return t.isReminded;
    if (filterType === "has_slip") return Boolean(t.slipUrl);

    return true;
  });

  const handleGenerateCredentials = () => {
    if (!regName.trim()) {
      alert("⚠️ කරුණාකර ගුරුවරයාගේ නම ඇතුළත් කරන්න.");
      return;
    }

    let maxId = 0;
    if (teachersList && teachersList.length > 0) {
      teachersList.forEach((t) => {
        if (t && t.teacher_id) {
          const numMatch = String(t.teacher_id).match(/\d+/);
          if (numMatch) {
            const num = parseInt(numMatch[0], 10);
            if (num > maxId) {
              maxId = num;
            }
          }
        }
      });
    }

    const baseId = maxId > 0 ? maxId : 575;
    const nextId = `teach_${baseId + 1}`;

    const cleanName = regName.trim().split(" ")[0].toLowerCase().replace(/[^a-z]/g, "");
    const randomNum = Math.floor(Math.random() * 90) + 10;
    const newUsername = `${cleanName}${randomNum}`;
    const newPassword = Math.floor(100000 + Math.random() * 900000).toString();

    setRegGeneratedId(nextId);
    setRegUsername(newUsername);
    setRegPassword(newPassword);

    const msg = buildTeacherWelcomeMessage({
      teacher_id: nextId,
      teacher_name: regName.trim(),
      username: newUsername,
      password: newPassword,
    });

    setRegMessage(msg);
  };

  const handleRegisterTeacher = async () => {
    if (!regGeneratedId || !regUsername || !regPassword) return alert("⚠️ කරුණාකර පළමුව Credentials Generate කරන්න.");

    if (!regFile) {
      const proceedWithoutPic = confirm("⚠️ ඔබ Profile Picture එකක් තෝරා නොමැත. පින්තූරයක් නොමැතිව ඉදිරියට යාමට අවශ්‍යද?");
      if (!proceedWithoutPic) return;
    }

    setIsRegistering(true);

    try {
      let profileUrl = "";

      if (regFile) {
        const formData = new FormData();
        formData.append("file", regFile);
        formData.append("teacher_id", regGeneratedId);

        const uploadRes = await fetch("/api/admin/upload-r2", {
          method: "POST",
          body: formData
        });

        const uploadData = await uploadRes.json().catch(() => ({}));

        if (!uploadRes.ok) {
          throw new Error(`R2 දෝෂයකි: ${uploadData.details || uploadData.error || uploadRes.statusText || "Vercel Environment Variables වල ගැටලුවක් විය හැක"}`);
        }

        profileUrl = uploadData.url;
      }

      const expDateObj = getSriLankaNow();
      expDateObj.setDate(expDateObj.getDate() + regPackageDays);
      const calculatedExpiryDate = expDateObj.toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" });

      const formattedWaNumber = formatWhatsAppPhone(regWhatsapp);

      const sheetRes = await fetch(N8N_REGISTER_TEACHER_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teacher_id: regGeneratedId,
          teacher_name: regName.trim(),
          username: regUsername,
          password: regPassword,
          whatsapp_number: formattedWaNumber || regWhatsapp.trim(),
          zoom_account_status: "Active",
          payment_status: "Paid",
          expiry_date: calculatedExpiryDate,
          profile_picture_url: profileUrl,
          max_concurrent_hosts: 1
        })
      });

      if (sheetRes.ok) {
        alert(`✅ ගුරුවරයා සාර්ථකව ලියාපදිංචි කරන ලදී! (Expiry Date: ${calculatedExpiryDate} - ${regPackageDays} Days)`);
        setRegName("");
        setRegWhatsapp("");
        setRegFile(null);
        setRegPreview("");
        setRegGeneratedId("");
        setRegUsername("");
        setRegPassword("");
        setRegMessage("");
        fetchPoolData(selectedDate);
      } else {
        throw new Error("n8n Webhook එක Google Sheet එකට දත්ත යැවීමට අසමත් විය.");
      }

    } catch (error: any) {
      console.error("Registration Error:", error);
      alert(`❌ ලියාපදිංචි කිරීමේදී දෝෂයක් සිදුවිය:\n\n${error.message}`);
    } finally {
      setIsRegistering(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070b19] flex items-center justify-center text-white font-sans p-4">
        <p className="text-sm animate-pulse flex items-center gap-2">⚙️ Loading Dashboard...</p>
      </div>
    );
  }

  const previewExpDateObj = getSriLankaNow();
  previewExpDateObj.setDate(previewExpDateObj.getDate() + regPackageDays);
  const previewExpDateStr = previewExpDateObj.toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" });
  const formattedRegWa = formatWhatsAppPhone(regWhatsapp);

  return (
    <div className="min-h-screen bg-[#070b19] text-white p-4 sm:p-6 font-sans selection:bg-blue-600/30">
      <div className="max-w-[1550px] mx-auto space-y-6">

        {/* TOP HEADER */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-900 pb-5 gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-200">
              ⚡ Digimart Admin Management Hub
            </h1>
            <p className="text-xs text-gray-400 mt-1">
              Zoom Pool Slots, Bank Slip Verifications, Teacher Subscriptions සහ Zoom Accounts Expirations සජීවීව Manage කරන්න.
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={() => fetchPoolData(selectedDate)}
              className="px-3.5 py-2 bg-blue-950/80 hover:bg-blue-900 border border-blue-800/60 text-blue-300 font-bold text-xs rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-md"
            >
              <span>🔄</span> Refresh Data
            </button>

            {(activeTab === "pool" || activeTab === "ending_schedule") && (
              <div className="bg-slate-900 border border-slate-800 p-1.5 rounded-xl flex items-center gap-2">
                <span className="text-xs text-gray-400 font-bold pl-2">📅 Date:</span>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={handleDateChange}
                  className="bg-slate-950 border border-slate-800 text-blue-400 font-bold px-3 py-1 rounded-lg text-xs focus:outline-none cursor-pointer"
                />
              </div>
            )}
          </div>
        </div>

        {/* ERROR BANNER */}
        {fetchError && (
          <div className="p-4 bg-rose-950/80 border border-rose-700 rounded-2xl flex items-center justify-between gap-3 text-xs text-rose-300">
            <div className="flex items-center gap-2">
              <span className="text-lg">⚠️</span>
              <p>{fetchError}</p>
            </div>
            <button
              onClick={() => fetchPoolData(selectedDate)}
              className="px-3 py-1 bg-rose-800 hover:bg-rose-700 text-white rounded-lg font-bold cursor-pointer"
            >
              නැවත උත්සාහ කරන්න
            </button>
          </div>
        )}

        {/* 7-TAB NAVIGATION */}
        <div className="flex items-center gap-2 border-b border-slate-900 pb-3 flex-wrap">
          <button
            onClick={() => setActiveTab("pool")}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === "pool"
                ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                : "bg-slate-900/60 text-gray-400 hover:bg-slate-900 hover:text-white border border-slate-800"
            }`}
          >
            <span>⚡</span> Zoom Pool Visualizer
          </button>

          <button
            onClick={() => setActiveTab("ending_schedule")}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === "ending_schedule"
                ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                : "bg-slate-900/60 text-gray-400 hover:bg-slate-900 hover:text-white border border-slate-800"
            }`}
          >
            <span>⏱️</span> Class End Timeline (30 Min)
            {allActiveScheduledClasses.length > 0 && (
              <span className="bg-blue-950 text-blue-300 border border-blue-700/80 px-2 py-0.5 rounded-full text-[10px] font-black">
                {allActiveScheduledClasses.length} Active
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("bank_slips")}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 relative cursor-pointer ${
              activeTab === "bank_slips"
                ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                : "bg-slate-900/60 text-gray-400 hover:bg-slate-900 hover:text-white border border-slate-800"
            }`}
          >
            <span>💳</span> Bank Slips Review
            {pendingSlips.length > 0 && (
              <span className="bg-amber-400 text-slate-950 px-2 py-0.5 rounded-full text-[10px] font-black animate-pulse">
                {pendingSlips.length} New
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("expirations")}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 relative cursor-pointer ${
              activeTab === "expirations"
                ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                : "bg-slate-900/60 text-gray-400 hover:bg-slate-900 hover:text-white border border-slate-800"
            }`}
          >
            <span>📅</span> Teacher Expirations Tracker
            {needReminderCount > 0 && (
              <span className="bg-amber-500 text-slate-950 px-2 py-0.5 rounded-full text-[10px] font-black animate-pulse">
                {needReminderCount} Need Remind
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("teachers_directory")}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 relative cursor-pointer ${
              activeTab === "teachers_directory"
                ? "bg-purple-600 text-white shadow-lg shadow-purple-600/20"
                : "bg-purple-950/40 text-purple-300 hover:bg-purple-900/60 border border-purple-900/50"
            }`}
          >
            <span>👨‍🏫</span> Teachers Directory ({teachersList.length})
          </button>

          <button
            onClick={() => setActiveTab("zoom_accounts")}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 relative cursor-pointer ${
              activeTab === "zoom_accounts"
                ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                : "bg-slate-900/60 text-gray-400 hover:bg-slate-900 hover:text-white border border-slate-800"
            }`}
          >
            <span>🛡️</span> Zoom Accounts Tracker
            {zoomExpiredCount > 0 && (
              <span className="bg-rose-500 text-white px-2 py-0.5 rounded-full text-[10px] font-black animate-pulse">
                {zoomExpiredCount} Expired
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("register")}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 relative cursor-pointer ${
              activeTab === "register"
                ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/20"
                : "bg-emerald-950/40 text-emerald-400 hover:bg-emerald-900/60 border border-emerald-900/50"
            }`}
          >
            <span>👤➕</span> New Registration
          </button>
        </div>

        {/* ========================================================================= */}
        {/* =============== TAB: TEACHERS DIRECTORY & CREDENTIALS =================== */}
        {/* ========================================================================= */}
        {!loading && activeTab === "teachers_directory" && (
          <div className="space-y-5 animate-fadeIn">
            <div className="bg-[#0b132b] border border-purple-900/50 p-4 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl">
              <div>
                <h2 className="text-base font-black text-purple-300 flex items-center gap-2">
                  <span>👨‍🏫</span> Teachers Directory, Login Credentials &amp; WhatsApp Contact
                </h2>
                <p className="text-[11px] text-gray-400 mt-0.5">
                  ගුරුවරුන්ගේ Username, Password, WhatsApp අංකය බලාගැනීමට සහ Chat History නොමැතිව වුවද කෙලින්ම WhatsApp Web හරහා Welcome/Login විස්තර යැවීමට.
                </p>
              </div>

              <div className="relative w-full md:w-96">
                <span className="absolute inset-y-0 left-3 flex items-center text-slate-400 text-sm">🔍</span>
                <input
                  type="text"
                  placeholder="Search ID, Name, Username, WhatsApp..."
                  value={dirSearchTerm}
                  onChange={(e) => setDirSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-9 py-2.5 bg-slate-950 border-2 border-slate-800 focus:border-purple-500 rounded-xl text-xs font-mono font-bold text-white placeholder-slate-500 focus:outline-none"
                />
                {dirSearchTerm && (
                  <button
                    onClick={() => setDirSearchTerm("")}
                    className="absolute inset-y-0 right-3 flex items-center text-slate-400 hover:text-white text-xs cursor-pointer"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

            <div className="bg-[#0b132b]/70 border border-slate-900 rounded-2xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-900 bg-slate-950/90 text-gray-400 font-mono text-[11px]">
                      <th className="p-4">TEACHER ID</th>
                      <th className="p-4">TEACHER NAME</th>
                      <th className="p-4">USERNAME</th>
                      <th className="p-4">PASSWORD</th>
                      <th className="p-4">WHATSAPP NUMBER</th>
                      <th className="p-4">STATUS</th>
                      <th className="p-4 text-right">ACTIONS (SEND CREDENTIALS / LOGIN)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900/60 text-slate-300">
                    {directoryTeachers.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center p-8 text-gray-500 italic">
                          කිසිදු ගුරුවරයෙකු හමු නොවීය.
                        </td>
                      </tr>
                    ) : (
                      directoryTeachers.map((t, idx) => {
                        const isPassShown = !!revealedPasswords[t.teacher_id];
                        const isPaid = String(t.payment_status || "UNPAID").toUpperCase() === "PAID";
                        const formattedWa = formatWhatsAppPhone(t.whatsapp_number);

                        return (
                          <tr key={idx} className="hover:bg-slate-900/40 transition-colors">
                            <td className="p-4 font-mono font-bold text-blue-400 whitespace-nowrap">
                              <button
                                onClick={() => handleCopyTeacherIdOnly(t.teacher_id)}
                                className="px-2 py-1 rounded-lg bg-slate-950 border border-slate-800 hover:text-blue-300 cursor-pointer"
                              >
                                {t.teacher_id} {copiedIdOnly === t.teacher_id && "✓"}
                              </button>
                            </td>

                            <td className="p-4 font-bold text-white max-w-[220px] truncate">
                              {t.teacher_name}
                            </td>

                            <td className="p-4 font-mono whitespace-nowrap">
                              {t.username ? (
                                <button
                                  onClick={() => handleCopyUsername(t.username!)}
                                  className="px-2.5 py-1 rounded-lg bg-purple-950/50 border border-purple-800/60 text-purple-300 hover:text-white cursor-pointer"
                                  title="Click to copy username"
                                >
                                  @{t.username} {copiedUsername === t.username && "✓"}
                                </button>
                              ) : (
                                <span className="text-gray-500">N/A</span>
                              )}
                            </td>

                            <td className="p-4 font-mono whitespace-nowrap">
                              {t.password ? (
                                <div className="inline-flex items-center gap-1.5">
                                  <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-emerald-400 font-bold">
                                    {isPassShown ? t.password : "••••••"}
                                  </span>
                                  <button
                                    onClick={() =>
                                      setRevealedPasswords((prev) => ({
                                        ...prev,
                                        [t.teacher_id]: !prev[t.teacher_id],
                                      }))
                                    }
                                    className="px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-[10px] text-gray-300 cursor-pointer"
                                    title={isPassShown ? "Hide Password" : "Show Password"}
                                  >
                                    {isPassShown ? "🙈" : "👁️"}
                                  </button>
                                  <button
                                    onClick={() => handleCopyPassword(t.teacher_id, t.password!)}
                                    className="px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-[10px] text-amber-300 cursor-pointer"
                                    title="Copy Password"
                                  >
                                    {copiedPassId === t.teacher_id ? "✓" : "📋"}
                                  </button>
                                </div>
                              ) : (
                                <span className="text-gray-500">N/A</span>
                              )}
                            </td>

                            <td className="p-4 font-mono whitespace-nowrap">
                              {formattedWa ? (
                                <span className="text-emerald-300 font-bold">+{formattedWa}</span>
                              ) : (
                                <span className="text-gray-500 italic">Not Added</span>
                              )}
                            </td>

                            <td className="p-4 whitespace-nowrap">
                              <span
                                className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold ${
                                  isPaid
                                    ? "bg-emerald-950 text-emerald-400 border border-emerald-800"
                                    : "bg-rose-950 text-rose-400 border border-rose-800"
                                }`}
                              >
                                {isPaid ? "PAID" : "UNPAID"}
                              </span>
                            </td>

                            <td className="p-4 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  onClick={() => handleCopyFullWelcome(t)}
                                  className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-blue-300 font-bold text-[11px] cursor-pointer"
                                  title="Copy Full Welcome & Login Guide Message"
                                >
                                  {copiedWelcomeId === t.teacher_id ? "✅ Copied!" : "📋 Welcome Msg"}
                                </button>

                                {formattedWa && (
                                  <button
                                    onClick={() => handleOpenWhatsAppWebWelcome(t)}
                                    className="px-2.5 py-1.5 rounded-xl bg-emerald-950 hover:bg-emerald-800 border border-emerald-600 text-emerald-300 hover:text-white font-bold text-[11px] cursor-pointer"
                                    title="Open Direct WhatsApp Web Chat with Welcome Message"
                                  >
                                    💬 WA Web
                                  </button>
                                )}

                                <button
                                  onClick={() => handleLoginAsTeacher(t)}
                                  className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-[11px] cursor-pointer"
                                >
                                  🔑 Dashboard
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 🎯 TAB 6: REGISTRATION TAB CONTENT */}
        {activeTab === "register" && (
          <div className="space-y-6 animate-fadeIn max-w-5xl mx-auto">
            <div className="bg-[#0b132b] border border-slate-800 p-5 rounded-3xl space-y-4 shadow-xl">
              <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
                <span className="text-2xl">📝</span>
                <div>
                  <h2 className="text-lg font-black text-emerald-400">Register New Teacher</h2>
                  <p className="text-[11px] text-gray-400">අලුත් ගුරුවරයෙකු ලියාපදිංචි කර, WhatsApp අංකය, Package කාලය තෝරා Username හා Password ස්වයංක්‍රීයව සකසන්න.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1.5">Teacher Name</label>
                    <input
                      type="text"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="Enter full name"
                      className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1.5">
                      WhatsApp Number <span className="text-emerald-400">(Reminders &amp; Login Info සඳහා)</span>
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-3 flex items-center text-emerald-400 text-xs">📱</span>
                      <input
                        type="tel"
                        value={regWhatsapp}
                        onChange={(e) => setRegWhatsapp(e.target.value)}
                        placeholder="e.g. 0771234567 or 94771234567"
                        className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-emerald-300 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    {formattedRegWa && (
                      <p className="text-[10px] text-emerald-400/90 font-mono mt-1">
                        ✓ Saved Format: <strong>+{formattedRegWa}</strong>
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1.5">
                      Package Duration (Auto Expiry Date)
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setRegPackageDays(15)}
                        className={`p-3 rounded-xl border text-left transition cursor-pointer flex items-center justify-between ${
                          regPackageDays === 15
                            ? "bg-blue-950/80 border-blue-500 text-white shadow-md shadow-blue-600/20"
                            : "bg-slate-950 border-slate-800 text-gray-400 hover:border-slate-700"
                        }`}
                      >
                        <div>
                          <span className="text-xs font-black block text-blue-400">📅 15 Days</span>
                          <span className="text-[10px] text-gray-400">2 Weeks Package</span>
                        </div>
                        <span className={`w-4 h-4 rounded-full border flex items-center justify-center text-[10px] ${
                          regPackageDays === 15 ? "border-blue-400 bg-blue-500 text-white" : "border-slate-600"
                        }`}>
                          {regPackageDays === 15 && "✓"}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setRegPackageDays(30)}
                        className={`p-3 rounded-xl border text-left transition cursor-pointer flex items-center justify-between ${
                          regPackageDays === 30
                            ? "bg-emerald-950/80 border-emerald-500 text-white shadow-md shadow-emerald-600/20"
                            : "bg-slate-950 border-slate-800 text-gray-400 hover:border-slate-700"
                        }`}
                      >
                        <div>
                          <span className="text-xs font-black block text-emerald-400">📅 30 Days</span>
                          <span className="text-[10px] text-gray-400">1 Month Package</span>
                        </div>
                        <span className={`w-4 h-4 rounded-full border flex items-center justify-center text-[10px] ${
                          regPackageDays === 30 ? "border-emerald-400 bg-emerald-500 text-white" : "border-slate-600"
                        }`}>
                          {regPackageDays === 30 && "✓"}
                        </span>
                      </button>
                    </div>
                    <p className="text-[10px] text-amber-400/90 font-mono mt-1.5">
                      🗓️ Set Expire Date: <strong>{previewExpDateStr}</strong> (+{regPackageDays} Days from today)
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1.5">Profile Picture</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setRegFile(file);
                          setRegPreview(URL.createObjectURL(file));
                        }
                      }}
                      className="block w-full text-xs text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-slate-800 file:text-blue-400 hover:file:bg-slate-700 cursor-pointer"
                    />
                    {regPreview && (
                      <div className="mt-3">
                        <img src={regPreview} alt="Preview" className="w-16 h-16 rounded-xl object-cover border border-slate-700 shadow-md" />
                      </div>
                    )}
                  </div>

                  <button
                    onClick={handleGenerateCredentials}
                    className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-blue-300 font-bold text-xs rounded-xl transition-colors cursor-pointer border border-slate-700"
                  >
                    ⚙️ Generate Credentials
                  </button>

                  {regGeneratedId && (
                    <div className="bg-slate-950 border border-slate-800 p-3 rounded-xl space-y-2 mt-4">
                      <div className="flex justify-between items-center text-xs font-mono">
                        <span className="text-gray-500">Teacher ID:</span>
                        <span className="text-amber-400 font-bold">{regGeneratedId}</span>
                      </div>
                      <div className="flex justify-between items-center text-xs font-mono">
                        <span className="text-gray-500">Username:</span>
                        <span className="text-blue-400 font-bold">{regUsername}</span>
                      </div>
                      <div className="flex justify-between items-center text-xs font-mono">
                        <span className="text-gray-500">Password:</span>
                        <span className="text-emerald-400 font-bold">{regPassword}</span>
                      </div>
                      <div className="flex justify-between items-center text-xs font-mono">
                        <span className="text-gray-500">WhatsApp:</span>
                        <span className="text-emerald-300 font-bold">{formattedRegWa ? `+${formattedRegWa}` : "Not Entered"}</span>
                      </div>
                      <div className="flex justify-between items-center text-xs font-mono">
                        <span className="text-gray-500">Expire Date ({regPackageDays}D):</span>
                        <span className="text-purple-400 font-bold">{previewExpDateStr}</span>
                      </div>

                      <button
                        onClick={handleRegisterTeacher}
                        disabled={isRegistering}
                        className="w-full py-3 mt-3 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-gray-500 text-white font-black text-xs rounded-xl shadow-lg transition-colors cursor-pointer"
                      >
                        {isRegistering ? "⏳ Uploading & Registering..." : `🚀 Confirm & Save (${regPackageDays} Days)`}
                      </button>
                    </div>
                  )}
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col h-full">
                  <h3 className="text-xs font-bold text-gray-400 mb-3 flex items-center gap-1.5">
                    <span>💬</span> WhatsApp Welcome Message Preview
                  </h3>
                  <textarea
                    value={regMessage}
                    onChange={(e) => setRegMessage(e.target.value)}
                    placeholder="Generate credentials to see the message..."
                    className="w-full flex-grow p-3 bg-slate-900 border border-slate-800 rounded-lg text-xs font-mono text-gray-300 focus:outline-none resize-none h-48"
                  />
                  {regMessage && (
                    <div className="mt-3 flex flex-col sm:flex-row gap-2">
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(regMessage);
                          alert("✅ Message copied to clipboard!");
                        }}
                        className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
                      >
                        📋 Copy Message
                      </button>

                      {formattedRegWa && (
                        <button
                          onClick={() => {
                            const waWebUrl = `https://web.whatsapp.com/send?phone=${formattedRegWa}&text=${encodeURIComponent(regMessage)}`;
                            window.open(waWebUrl, "_blank", "noopener,noreferrer");
                          }}
                          className="flex-1 py-2.5 bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer shadow-md"
                        >
                          💬 Send via WhatsApp Web
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* ==================== TAB 1: ZOOM POOL VISUALIZER ======================== */}
        {/* ========================================================================= */}
        {!loading && activeTab === "pool" && (
          <div className="space-y-6 animate-fadeIn">

            {/* ⚡ EARLY ENDED CLASSES TABLE */}
            {earlyEndedClasses.length > 0 && (
              <div className="bg-[#0b132b]/95 border-2 border-amber-500/50 rounded-3xl p-5 shadow-2xl space-y-3 relative overflow-hidden">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-amber-900/40 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xl animate-bounce">⚡</span>
                    <h2 className="text-sm font-black text-amber-400 uppercase tracking-wider">
                      EARLY ENDED CLASSES ({earlyEndedClasses.length}) — AVAILABLE TO FREE SLOT
                    </h2>
                  </div>
                  <p className="text-[11px] text-amber-300/80 font-medium">
                    ⚠️ Interval / Break එකක සිටින පන්ති Free Slot නොකිරීමට Start Time හා Scheduled End Time පරීක්ෂා කරන්න.
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 bg-slate-950/90 text-gray-400 font-mono text-[11px]">
                        <th className="p-3">ZOOM ACCOUNT</th>
                        <th className="p-3">MEETING ID</th>
                        <th className="p-3">TEACHER ID</th>
                        <th className="p-3">TOPIC</th>
                        <th className="p-3">START TIME</th>
                        <th className="p-3">SCHEDULED END</th>
                        <th className="p-3">TIME STATUS / INTERVAL CHECK</th>
                        <th className="p-3 text-right">ACTION</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-slate-200">
                      {earlyEndedClasses.map((item, idx) => {
                        const isEndingThis = endingMeetingId === item.zoom_id;
                        return (
                          <tr key={idx} className="hover:bg-slate-900/60 transition-colors">
                            <td className="p-3 font-mono font-bold text-amber-300 whitespace-nowrap">
                              ⚡ {item.accId}
                            </td>
                            <td className="p-3 font-mono font-bold text-amber-400 whitespace-nowrap">
                              {item.zoom_id}
                            </td>
                            <td className="p-3 font-mono text-blue-400 whitespace-nowrap">
                              <span className="inline-flex items-center gap-1">
                                <span>👤</span> {item.teacher_id}
                              </span>
                            </td>
                            <td className="p-3 font-medium text-white max-w-[200px] truncate">
                              {item.topic}
                            </td>
                            <td className="p-3 font-mono font-bold text-blue-300 whitespace-nowrap">
                              🕒 {item.time || "N/A"}
                            </td>
                            <td className="p-3 font-mono whitespace-nowrap">
                              <div className="flex flex-col">
                                <span className="font-bold text-purple-300">
                                  🏁 {item.scheduledEndTimeStr}
                                </span>
                                <span className="text-[10px] text-gray-400">
                                  ({formatDuration(item.durationMins)})
                                </span>
                              </div>
                            </td>
                            <td className="p-3 whitespace-nowrap">
                              {item.isStillInWindow ? (
                                <span className="px-2.5 py-1 bg-amber-950/90 border border-amber-600/90 text-amber-300 font-bold font-mono rounded-lg text-[10px] inline-flex items-center gap-1 animate-pulse">
                                  ⏳ Break විය හැක (තව {item.minsRemaining}m)
                                </span>
                              ) : (
                                <span className="px-2.5 py-1 bg-emerald-950/90 border border-emerald-700 text-emerald-300 font-bold font-mono rounded-lg text-[10px] inline-flex items-center gap-1">
                                  ✅ Schedule අවසන් ({item.scheduledEndTimeStr})
                                </span>
                              )}
                            </td>
                            <td className="p-3 text-right whitespace-nowrap">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => {
                                    const cleanZoomId = item.zoom_id ? item.zoom_id.toString().replace(/\D/g, "") : item.meeting_id_row;
                                    const startUrl = `https://n8n.epanthiya.com/webhook/start-zoom-class?meeting_id=${cleanZoomId}`;
                                    window.open(startUrl, "_blank");
                                  }}
                                  className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white rounded-xl font-black text-[11px] transition-all cursor-pointer shadow-md"
                                >
                                  ▶️ Start
                                </button>
                                <button
                                  onClick={() => handleFreeSlot(item)}
                                  disabled={isEndingThis}
                                  className={`px-3.5 py-1.5 rounded-xl font-black text-[11px] transition-all shadow-md flex items-center gap-1.5 cursor-pointer ${
                                    item.isStillInWindow
                                      ? "bg-amber-600 hover:bg-amber-500 text-slate-950"
                                      : "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white"
                                  } disabled:opacity-50`}
                                >
                                  <span>✅</span>
                                  <span>{isEndingThis ? "Freeing..." : "Release Slot"}</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 🎯 NEXT 6 HOURS LIVE AVAILABILITY PANEL + EMAIL LIST DROPDOWN */}
            <div className="bg-[#0b132b] border border-blue-900/60 rounded-3xl p-5 shadow-2xl space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xl">📊</span>
                  <div>
                    <h3 className="text-sm font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400 uppercase tracking-wider">
                      NEXT 6 HOURS LIVE AVAILABILITY FORECAST (ACTIVE POOL: {totalActivePool})
                    </h3>
                    <p className="text-[11px] text-gray-400">
                      තෝරාගත් කාලය + 60m Buffer සහිතව 100% Schedule විය හැකි Accounts ගණන. Email List බැලීමට කාඩ් එකක් Click කරන්න.
                    </p>
                  </div>
                </div>

                {/* Duration Selector */}
                <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-xl">
                  <span className="text-[11px] text-gray-400 font-bold">⏱️ Test Class Duration:</span>
                  <select
                    value={forecastDurationMins}
                    onChange={(e) => setForecastDurationMins(Number(e.target.value))}
                    className="bg-slate-900 border border-slate-700 text-blue-300 font-mono font-bold text-xs px-2 py-1 rounded-lg focus:outline-none cursor-pointer"
                  >
                    <option value={60}>1 Hour (60m)</option>
                    <option value={90}>1.5 Hours (90m)</option>
                    <option value={120}>2 Hours (120m)</option>
                    <option value={180}>3 Hours (180m)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {nextHoursAvailability.map((hourSlot, hIdx) => {
                  const isHighDemand = hourSlot.freeCount <= 5;
                  const isModerate = hourSlot.freeCount > 5 && hourSlot.freeCount <= 15;
                  const isSelected = expandedForecastIdx === hIdx;

                  return (
                    <button
                      type="button"
                      key={hIdx}
                      onClick={() => setExpandedForecastIdx(isSelected ? null : hIdx)}
                      className={`p-3.5 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center justify-between ${
                        isSelected
                          ? "bg-blue-950/90 border-blue-400 ring-2 ring-blue-400/50 shadow-lg scale-[1.02]"
                          : hourSlot.isCurrent
                          ? "bg-blue-950/60 border-blue-500/80 hover:border-blue-400"
                          : "bg-slate-950/70 border-slate-800/90 hover:border-slate-700"
                      }`}
                    >
                      <div className="flex items-center justify-center gap-1 w-full">
                        <span className="text-[11px] font-mono font-bold text-gray-300 truncate">
                          {hourSlot.timeRange}
                        </span>
                        {hourSlot.isCurrent && (
                          <span className="text-[9px] bg-blue-500 text-white font-bold px-1 rounded">NOW</span>
                        )}
                      </div>

                      <div className="my-2">
                        <span className={`text-2xl font-black font-mono ${
                          hourSlot.freeCount === 0
                            ? "text-rose-500"
                            : isHighDemand
                            ? "text-rose-400"
                            : isModerate
                            ? "text-amber-400"
                            : "text-emerald-400"
                        }`}>
                          {hourSlot.freeCount}
                        </span>
                        <span className="text-[10px] text-gray-400 block font-medium">100% Free Accounts</span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-black uppercase inline-block border ${
                          hourSlot.freeCount === 0
                            ? "bg-rose-950 text-rose-300 border-rose-700"
                            : isHighDemand
                            ? "bg-rose-950 text-rose-300 border-rose-800"
                            : isModerate
                            ? "bg-amber-950 text-amber-300 border-amber-800"
                            : "bg-emerald-950 text-emerald-300 border-emerald-800"
                        }`}>
                          {hourSlot.freeCount === 0 ? "Full" : isHighDemand ? "Low" : isModerate ? "Moderate" : "Available"}
                        </span>
                        <span className="text-[10px] text-blue-300 font-bold">
                          {isSelected ? "▲" : "▼"}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* 🎯 EXPANDABLE DROPDOWN: 100% FREE ACCOUNTS EMAIL LIST */}
              {activeForecastSlot && (
                <div className="bg-slate-950/95 border border-blue-800/70 rounded-2xl p-4 space-y-3 animate-fadeIn">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm">📧</span>
                      <h4 className="text-xs font-black text-blue-300 uppercase tracking-wide">
                        100% Free Zoom Accounts for [{activeForecastSlot.timeRange}] ({activeForecastSlot.freeAccounts.length} Available)
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => setExpandedForecastIdx(null)}
                      className="text-[11px] text-gray-400 hover:text-white font-bold px-2 py-0.5 rounded bg-slate-900 border border-slate-800 cursor-pointer self-end sm:self-auto"
                    >
                      ✕ Close List
                    </button>
                  </div>

                  {activeForecastSlot.freeAccounts.length === 0 ? (
                    <div className="py-4 text-center text-xs text-rose-400 font-bold">
                      ⚠️ මෙම වේලාවට ({formatDuration(forecastDurationMins)} + 60m buffer සහිතව) 100% නිදහස් Zoom Account එකක් නොමැත.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-64 overflow-y-auto pr-1">
                      {activeForecastSlot.freeAccounts.map((fa) => {
                        const isEmailCopied = copiedEmailText === fa.email;
                        return (
                          <div
                            key={fa.accId}
                            className="bg-[#0b132b] border border-slate-800 hover:border-emerald-700/70 rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-xs transition"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="font-mono font-black text-emerald-400">⚡ {fa.accId}</span>
                                <span className="text-[9px] px-1.5 py-0.2 rounded bg-blue-950 border border-blue-800 text-blue-300 font-mono">
                                  {fa.poolType}
                                </span>
                              </div>
                              <p className="text-[11px] font-mono text-gray-300 truncate mt-0.5" title={fa.email}>
                                {fa.email}
                              </p>
                            </div>

                            {fa.email && fa.email !== "No Email Set" && (
                              <button
                                type="button"
                                onClick={() => handleCopyEmailAddress(fa.email)}
                                className="px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[10px] font-bold text-blue-300 shrink-0 cursor-pointer"
                                title="Copy Email"
                              >
                                {isEmailCopied ? "✓ Copied" : "📋 Copy"}
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 🎯 ZOOM POOL ACCOUNTS GRID */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {activeAccountKeys.map((accId) => {
                const acc = poolData[accId];
                const classes = acc?.classes || [];

                return (
                  <div
                    key={accId}
                    className="bg-[#0b132b]/80 border border-slate-800 rounded-3xl p-5 space-y-4 shadow-xl"
                  >
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs px-2 py-0.5 rounded-md bg-blue-950 border border-blue-800 font-mono text-blue-300 font-bold">
                            {acc.pool_type || "100p"}
                          </span>
                          <h3 className="text-base font-black text-white font-mono">{accId}</h3>
                        </div>
                        {acc.email && (
                          <p className="text-[11px] text-gray-400 truncate max-w-[220px] mt-0.5 font-mono">
                            {acc.email}
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-emerald-950 text-emerald-400 border border-emerald-800">
                          ACTIVE
                        </span>
                        <p className="text-[10px] text-gray-500 mt-1 font-mono">
                          {classes.length} Classes
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {classes.length === 0 ? (
                        <p className="text-xs text-gray-500 italic py-4 text-center">
                          No classes scheduled for today.
                        </p>
                      ) : (
                        classes.map((cls, cIdx) => {
                          const isEnded = isMeetingEnded(cls);
                          const st = String(cls.status || cls.Status || "").trim().toUpperCase();
                          const isEarly = st === "EARLY_ENDED" || st.includes("EARLY");

                          return (
                            <div
                              key={cIdx}
                              className={`p-3 rounded-2xl border text-xs space-y-1.5 transition-all ${
                                isEnded
                                  ? "bg-slate-950/40 border-slate-900 opacity-60"
                                  : isEarly
                                  ? "bg-amber-950/40 border-amber-700/60"
                                  : "bg-slate-950/90 border-slate-800"
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-mono font-bold text-blue-400 flex items-center gap-1">
                                  <span>⏰</span> {cls.time}
                                </span>
                                <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-black ${
                                  isEnded ? "bg-slate-900 text-gray-400" :
                                  isEarly ? "bg-amber-500 text-slate-950" :
                                  "bg-emerald-950 text-emerald-400 border border-emerald-800"
                                }`}>
                                  {cls.status || "SCHEDULED"}
                                </span>
                              </div>

                              <p className="font-bold text-white truncate">{cls.topic}</p>

                              <div className="flex items-center justify-between text-[11px] text-gray-400 font-mono pt-1 border-t border-slate-900">
                                <span>👤 {cls.teacher_id}</span>
                                <span>Duration: {formatDuration(cls.duration)}</span>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* ==================== TAB 2: CLASS END TIMELINE (30 MIN) ================== */}
        {/* ========================================================================= */}
        {!loading && activeTab === "ending_schedule" && (
          <div className="space-y-6 animate-fadeIn">
            <div className="bg-[#0b132b] border border-slate-800 p-4 rounded-3xl space-y-3 shadow-xl">
              <div className="relative w-full">
                <span className="absolute inset-y-0 left-3.5 flex items-center text-slate-400 text-sm">🔍</span>
                <input
                  type="text"
                  placeholder="Search Class, Teacher ID, Zoom Account..."
                  value={timelineSearch}
                  onChange={(e) => setTimelineSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-2xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setTimelineStatusFilter("ALL")}
                  className={`px-4 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                    timelineStatusFilter === "ALL"
                      ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                      : "bg-slate-900 text-gray-400 hover:text-white border border-slate-800"
                  }`}
                >
                  <span>📋 All</span>
                  <span className="bg-slate-950 px-1.5 py-0.2 rounded-full text-[10px]">
                    {allActiveScheduledClasses.length}
                  </span>
                </button>

                <button
                  onClick={() => setTimelineStatusFilter("SCHEDULED")}
                  className={`px-4 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                    timelineStatusFilter === "SCHEDULED"
                      ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                      : "bg-slate-900 text-gray-400 hover:text-white border border-slate-800"
                  }`}
                >
                  <span>🟢 Scheduled Only</span>
                  <span className="bg-slate-950 text-blue-300 px-1.5 py-0.2 rounded-full text-[10px]">
                    {allActiveScheduledClasses.filter(c => !c.isStarted).length}
                  </span>
                </button>

                <button
                  onClick={() => setTimelineStatusFilter("STARTED")}
                  className={`px-4 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                    timelineStatusFilter === "STARTED"
                      ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30"
                      : "bg-slate-900 text-gray-400 hover:text-white border border-slate-800"
                  }`}
                >
                  <span>🔴 Started (Live)</span>
                  <span className="bg-slate-950 text-emerald-300 px-1.5 py-0.2 rounded-full text-[10px]">
                    {allActiveScheduledClasses.filter(c => c.isStarted).length}
                  </span>
                </button>
              </div>
            </div>

            <div className="space-y-5">
              {timelineGroups.length === 0 ? (
                <div className="bg-[#0b132b]/80 border border-slate-800 rounded-3xl p-12 text-center text-gray-500 italic">
                  කිසිදු Class එකක් හමු නොවීය.
                </div>
              ) : (
                timelineGroups.map((group, gIdx) => (
                  <div key={gIdx} className="space-y-2.5">
                    <div className="flex items-center gap-2">
                      <span className="px-3.5 py-1.5 bg-gradient-to-r from-amber-950/80 to-amber-900/40 border border-amber-600/60 rounded-xl text-amber-300 font-mono font-black text-xs inline-flex items-center gap-1.5 shadow-md">
                        <span>🏁</span>
                        <span>{group.endStr} ({group.classes.length} {group.classes.length === 1 ? "Class" : "Classes"} Free)</span>
                      </span>
                    </div>

                    <div className="space-y-2">
                      {group.classes.map((cls, cIdx) => (
                        <div
                          key={cIdx}
                          className="bg-[#0b132b]/90 border border-slate-800 hover:border-slate-700 p-4 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-lg transition-all"
                        >
                          <div className="flex items-center gap-3">
                            <span className="px-3 py-1 bg-blue-950/80 border border-blue-700/80 text-blue-300 font-mono font-black rounded-xl text-xs">
                              ⚡ {cls.accId}
                            </span>

                            <div className="space-y-1">
                              <h4 className="text-sm font-bold text-white">{cls.topic}</h4>
                              <div className="flex items-center gap-3 text-[11px] text-gray-400 font-mono">
                                <span className="text-blue-400">👤 {cls.teacher_id}</span>
                                <span>•</span>
                                <span>Duration: {formatDuration(cls.duration)}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-between w-full md:w-auto md:justify-end gap-4 border-t md:border-t-0 pt-2 md:pt-0 border-slate-900">
                            <div className="text-left md:text-right font-mono">
                              <span className="text-xs font-bold text-blue-300 block">
                                🕒 {cls.time} ➔ {cls.endStr}
                              </span>
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-block mt-0.5 border ${
                                cls.isStarted
                                  ? "bg-emerald-950 text-emerald-400 border-emerald-800"
                                  : "bg-slate-900 text-gray-400 border-slate-800"
                              }`}>
                                {cls.status || "SCHEDULED"}
                              </span>
                            </div>

                            <button
                              onClick={() => handleForceEndMeeting({ ...cls, accId: cls.accId })}
                              className="px-3 py-1.5 bg-rose-950/80 hover:bg-rose-900 border border-rose-800 text-rose-300 rounded-xl text-xs font-bold transition cursor-pointer"
                            >
                              End Meeting
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ==================== TAB 3: BANK SLIPS REVIEW ==================== */}
        {!loading && activeTab === "bank_slips" && (
          <div className="space-y-6 animate-fadeIn">
            <div className="bg-[#0b132b] border border-slate-900 p-4 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto">
                <button
                  onClick={() => setSlipSubTab("pending")}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    slipSubTab === "pending"
                      ? "bg-amber-500 text-slate-950 font-black shadow-lg shadow-amber-500/20"
                      : "bg-slate-900 text-gray-400 hover:text-white border border-slate-800"
                  }`}
                >
                  <span>⏳ Pending Approval</span>
                  <span className="bg-slate-950 text-amber-300 px-2 py-0.5 rounded-full text-[10px] font-bold">
                    {pendingSlips.length}
                  </span>
                </button>

                <button
                  onClick={() => setSlipSubTab("approved")}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    slipSubTab === "approved"
                      ? "bg-emerald-600 text-white font-black shadow-lg shadow-emerald-600/20"
                      : "bg-slate-900 text-gray-400 hover:text-white border border-slate-800"
                  }`}
                >
                  <span>✅ Approved</span>
                  <span className="bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded-full text-[10px] font-bold">
                    {approvedSlipsList.length}
                  </span>
                </button>

                <button
                  onClick={() => setSlipSubTab("rejected")}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    slipSubTab === "rejected"
                      ? "bg-rose-600 text-white font-black shadow-lg shadow-rose-600/20"
                      : "bg-slate-900 text-gray-400 hover:text-white border border-slate-800"
                  }`}
                >
                  <span>❌ Rejected</span>
                  <span className="bg-rose-950 text-rose-300 px-2 py-0.5 rounded-full text-[10px] font-bold">
                    {rejectedSlipsList.length}
                  </span>
                </button>

                <button
                  onClick={() => setSlipSubTab("dismissed")}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    slipSubTab === "dismissed"
                      ? "bg-slate-600 text-white font-black shadow-lg shadow-slate-600/20"
                      : "bg-slate-900 text-gray-400 hover:text-white border border-slate-800"
                  }`}
                >
                  <span>🗑️ Dismissed</span>
                  <span className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full text-[10px] font-bold">
                    {dismissedSlipsList.length}
                  </span>
                </button>
              </div>

              <div className="w-full md:w-80">
                <input
                  type="text"
                  placeholder="🔍 Search ID (e.g. 69 or teach_69)..."
                  value={slipSearchTerm}
                  onChange={(e) => setSlipSearchTerm(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 font-mono"
                />
              </div>
            </div>

            <div className="bg-[#0b132b]/60 border border-slate-900 rounded-2xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-900 bg-slate-950/80 text-gray-400 font-mono">
                      <th className="p-4">SLIP PREVIEW</th>
                      <th className="p-4">TEACHER ID</th>
                      <th className="p-4">TEACHER NAME</th>
                      <th className="p-4">DATABASE STATUS</th>
                      <th className="p-4">EXPIRE DATE</th>
                      <th className="p-4 text-right">ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900/60 text-slate-300">
                    {filteredSlips.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center p-8 text-gray-500 italic">
                          කිසිදු Bank Slip එකක් මෙම කාණ්ඩයේ හමු නොවීය.
                        </td>
                      </tr>
                    ) : (
                      filteredSlips.map((t, idx) => (
                        <tr key={idx} className="hover:bg-slate-900/40 transition-colors">
                          <td className="p-4">
                            <button
                              onClick={() => setSlipModalTeacher(t)}
                              className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-blue-400 font-bold rounded-xl text-xs cursor-pointer flex items-center gap-1.5"
                            >
                              <span>👁️</span> View Slip
                            </button>
                          </td>
                          <td className="p-4 font-mono font-bold text-blue-400">
                            <button
                              onClick={() => handleLoginAsTeacher(t)}
                              title="Click to directly login to this teacher's dashboard"
                              className="hover:underline flex items-center gap-1 cursor-pointer"
                            >
                              <span>{t.teacher_id}</span>
                              <span className="text-[10px] text-amber-400 font-bold">↗</span>
                            </button>
                          </td>
                          <td className="p-4 font-bold text-white">{t.teacher_name}</td>
                          <td className="p-4">
                            <span className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-black ${
                              t.slipStatus === "PENDING" || !t.slipStatus ? "bg-amber-950 border border-amber-700 text-amber-300 animate-pulse" :
                              t.slipStatus === "APPROVED" ? "bg-emerald-950 border border-emerald-700 text-emerald-300" :
                              t.slipStatus === "DISMISSED" ? "bg-slate-800 border border-slate-600 text-slate-300" :
                              "bg-rose-950 border border-rose-700 text-rose-300"
                            }`}>
                              {t.slipStatus}
                            </span>
                          </td>
                          <td className="p-4 font-mono text-amber-400">{t.expiry_date || "Not Set"}</td>
                          <td className="p-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => handleExtendDays(t, 15)}
                                className="px-2.5 py-1.5 bg-blue-950 hover:bg-blue-900 border border-blue-700 text-blue-300 font-bold rounded-xl text-[11px] cursor-pointer"
                              >
                                +15D
                              </button>
                              <button
                                onClick={() => handleExtendDays(t, 30)}
                                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-[11px] cursor-pointer shadow-md"
                              >
                                +30D Approve
                              </button>
                              {t.slipStatus !== "DISMISSED" && (
                                <button
                                  onClick={() => handleDismissSlip(t)}
                                  title="Dismiss slip without rejecting or changing payment status"
                                  className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-300 font-bold rounded-xl text-[11px] cursor-pointer"
                                >
                                  🗑️ Dismiss
                                </button>
                              )}
                              {t.slipStatus !== "REJECTED" && (
                                <button
                                  onClick={() => handleRejectSlip(t)}
                                  className="px-2.5 py-1.5 bg-rose-950 hover:bg-rose-900 border border-rose-800 text-rose-300 font-bold rounded-xl text-[11px] cursor-pointer"
                                >
                                  ✕ Reject
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 4: TEACHER EXPIRATIONS TRACKER ==================== */}
        {!loading && activeTab === "expirations" && (
          <div className="space-y-6 animate-fadeIn">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-[#0b132b] border border-slate-900 p-4 rounded-2xl flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-400 font-medium">Total Teachers</p>
                  <h3 className="text-2xl font-black text-blue-400 mt-1">{processedTeachers.length}</h3>
                </div>
                <div className="w-10 h-10 bg-blue-950 border border-blue-900 rounded-xl flex items-center justify-center text-lg">👨‍🏫</div>
              </div>

              <div className="bg-[#0b132b] border border-slate-900 p-4 rounded-2xl flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-400 font-medium">Expired Accounts</p>
                  <h3 className="text-2xl font-black text-rose-400 mt-1">{expiredCount}</h3>
                </div>
                <div className="w-10 h-10 bg-rose-950 border border-rose-900 rounded-xl flex items-center justify-center text-lg">🔴</div>
              </div>

              <div className="bg-[#0b132b] border border-slate-900 p-4 rounded-2xl flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-400 font-medium">Pending Slips</p>
                  <h3 className="text-2xl font-black text-amber-400 mt-1">{pendingSlips.length}</h3>
                </div>
                <div className="w-10 h-10 bg-amber-950 border border-amber-900 rounded-xl flex items-center justify-center text-lg">💳</div>
              </div>

              <div className="bg-[#0b132b] border border-slate-900 p-4 rounded-2xl flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-400 font-medium">Active &amp; Paid</p>
                  <h3 className="text-2xl font-black text-emerald-400 mt-1">
                    {processedTeachers.filter(t => String(t.payment_status || "").toUpperCase() === "PAID").length}
                  </h3>
                </div>
                <div className="w-10 h-10 bg-emerald-950 border border-emerald-900 rounded-xl flex items-center justify-center text-lg">✅</div>
              </div>
            </div>

            <div className="bg-[#0b132b] border border-slate-800 p-4 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl">
              <div className="relative w-full md:w-96">
                <span className="absolute inset-y-0 left-3 flex items-center text-slate-400 text-sm">🔍</span>
                <input
                  type="text"
                  placeholder="Type ID Number (e.g. 69, 169), Name or WhatsApp..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-9 py-2.5 bg-slate-950 border-2 border-slate-800 focus:border-blue-500 rounded-xl text-xs font-mono font-bold text-white placeholder-slate-500 focus:outline-none transition-all shadow-inner"
                />
                {searchTerm && (
                  <button onClick={() => setSearchTerm("")} className="absolute inset-y-0 right-3 flex items-center text-slate-400 hover:text-white text-xs cursor-pointer">✕</button>
                )}
              </div>

              <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto flex-wrap">
                <button
                  onClick={() => setFilterType("all")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    filterType === "all" ? "bg-blue-600 text-white font-black" : "bg-slate-900 text-gray-400 hover:text-white"
                  }`}
                >
                  All ({processedTeachers.length})
                </button>

                <button
                  onClick={() => setFilterType("need_reminder")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                    filterType === "need_reminder" ? "bg-amber-500 text-slate-950 font-black shadow-md shadow-amber-500/30" : "bg-amber-950/40 text-amber-300 border border-amber-800/60"
                  }`}
                >
                  <span>📩 Need Remind</span>
                  <span className="bg-amber-400/30 px-1.5 py-0.2 rounded-full text-[10px]">{needReminderCount}</span>
                </button>

                <button
                  onClick={() => setFilterType("expired")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    filterType === "expired" ? "bg-rose-900 text-white font-black" : "bg-slate-900 text-gray-400 hover:text-white"
                  }`}
                >
                  🔴 Expired ({expiredCount})
                </button>

                <button
                  onClick={() => setFilterType("paid")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    filterType === "paid" ? "bg-emerald-600 text-white font-black" : "bg-slate-900 text-gray-400 hover:text-white"
                  }`}
                >
                  🟢 Paid
                </button>
              </div>
            </div>

            <div className="bg-[#0b132b]/60 border border-slate-900 rounded-2xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-900 bg-slate-950/80 text-gray-400 font-mono">
                      <th className="p-4">TEACHER ID</th>
                      <th className="p-4">USERNAME</th>
                      <th className="p-4">STATUS / DAYS LEFT</th>
                      <th className="p-4">REMINDER NOTICE (WA WEB)</th>
                      <th className="p-4">TEACHER NAME</th>
                      <th className="p-4">WHATSAPP</th>
                      <th className="p-4">PAYMENT STATUS</th>
                      <th className="p-4">EXPIRE DATE (SET)</th>
                      <th className="p-4 text-right">ONE-CLICK DASHBOARD</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900/60 text-slate-300">
                    {filteredTeachers.map((t, idx) => {
                      const days = t.daysLeft;
                      const isSaving = savingTeacherId === t.teacher_id;
                      const isPaid = String(t.payment_status || "UNPAID").toUpperCase() === "PAID";
                      const isReminded = t.isReminded;
                      const isCopied = copiedTeacherId === t.teacher_id;
                      const isIdCopied = copiedIdOnly === t.teacher_id;
                      const isUsernameCopied = copiedUsername === t.username;
                      const formattedWa = formatWhatsAppPhone(t.whatsapp_number);
                      const hasWhatsappNum = Boolean(formattedWa);

                      let statusBadge = null;
                      if (days === null) {
                        statusBadge = <span className="text-gray-500 font-mono">N/A</span>;
                      } else if (days <= 0) {
                        statusBadge = (
                          <span className="px-2.5 py-1 bg-rose-950/80 border border-rose-800 text-rose-400 font-bold font-mono rounded-lg">
                            🔴 Expired {Math.abs(days)}D ago
                          </span>
                        );
                      } else if (days <= 7) {
                        statusBadge = (
                          <span className="px-2.5 py-1 bg-amber-950/80 border border-amber-800 text-amber-400 font-bold font-mono rounded-lg animate-pulse">
                            ⚠️ {days} Days Left
                          </span>
                        );
                      } else {
                        statusBadge = (
                          <span className="px-2.5 py-1 bg-emerald-950/80 border border-emerald-800 text-emerald-400 font-bold font-mono rounded-lg">
                            🟢 {days} Days Left
                          </span>
                        );
                      }

                      return (
                        <tr key={idx} className="hover:bg-slate-900/40 transition-colors">
                          <td className="p-4 font-mono font-bold text-blue-400 whitespace-nowrap">
                            <button
                              onClick={() => handleCopyTeacherIdOnly(t.teacher_id)}
                              className="hover:text-blue-300 inline-flex items-center gap-1 cursor-pointer bg-slate-950 px-2 py-1 rounded-lg border border-slate-800"
                            >
                              <span>{t.teacher_id}</span>
                              {isIdCopied && <span className="text-[10px] text-emerald-400">✓</span>}
                            </button>
                          </td>

                          <td className="p-4 font-mono font-semibold whitespace-nowrap text-purple-300">
                            {t.username ? (
                              <button
                                onClick={() => handleCopyUsername(t.username as string)}
                                className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg transition-all cursor-pointer border ${
                                  isUsernameCopied
                                    ? "bg-emerald-950/60 border-emerald-700/80 text-emerald-300 shadow-sm"
                                    : "hover:bg-slate-900 border-transparent text-purple-300 hover:text-purple-200"
                                }`}
                                title="Click to copy username"
                              >
                                <span>@{t.username}</span>
                                {isUsernameCopied && (
                                  <span className="text-[10px] font-bold bg-emerald-900/50 px-1.5 py-0.5 rounded text-emerald-300">
                                    ✓ Copied
                                  </span>
                                )}
                              </button>
                            ) : (
                              "N/A"
                            )}
                          </td>

                          <td className="p-4 whitespace-nowrap">{statusBadge}</td>

                          <td className="p-4 whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                onClick={() => handleCopyReminder(t.teacher_name, t.teacher_id, days)}
                                className={`px-3 py-1.5 border text-[11px] font-bold rounded-xl transition-all inline-flex items-center gap-1.5 cursor-pointer shadow-sm ${
                                  isCopied
                                    ? "bg-emerald-600 border-emerald-400 text-white font-black"
                                    : isReminded
                                    ? "bg-emerald-950/50 border-emerald-800/70 text-emerald-300"
                                    : (days !== null && days <= 7)
                                    ? "bg-amber-600 hover:bg-amber-500 text-slate-950 font-black animate-pulse"
                                    : "bg-slate-900 hover:bg-slate-800 text-emerald-400 border-slate-700"
                                }`}
                              >
                                {isCopied ? "✅ Copied!" : isReminded ? "🔔 Reminded" : "📩 Copy Remind"}
                              </button>

                              {hasWhatsappNum && (
                                <button
                                  onClick={() => handleOpenWhatsAppWebReminder(t, days)}
                                  title={`Open Direct WhatsApp Web Chat (${t.whatsapp_number})`}
                                  className="px-2.5 py-1.5 bg-emerald-950/90 hover:bg-emerald-800 border border-emerald-600/70 text-emerald-300 hover:text-white text-[11px] font-bold rounded-xl transition-all inline-flex items-center gap-1 cursor-pointer shadow-sm"
                                >
                                  <span>💬</span>
                                  <span>WA Web</span>
                                </button>
                              )}
                            </div>
                          </td>

                          <td className="p-4 font-bold text-white max-w-xs truncate">{t.teacher_name}</td>

                          <td className="p-4 font-mono whitespace-nowrap">
                            {hasWhatsappNum ? (
                              <span className="text-emerald-300 font-bold">+{formattedWa}</span>
                            ) : (
                              <span className="text-gray-500 italic">Not Added</span>
                            )}
                          </td>

                          <td className="p-4 whitespace-nowrap">
                            <button
                              onClick={() => handleTogglePaymentStatus(t)}
                              disabled={isSaving}
                              className={`px-3 py-1 rounded-xl text-[11px] font-mono font-bold border cursor-pointer ${
                                isPaid ? "bg-emerald-950 border-emerald-600 text-emerald-300" : "bg-rose-950 border-rose-600 text-rose-300 animate-pulse"
                              }`}
                            >
                              {isPaid ? "✅ PAID" : "💳 UNPAID"}
                            </button>
                          </td>

                          <td className="p-4 whitespace-nowrap">
                            <input
                              type="date"
                              value={t.expiry_date || ""}
                              onChange={(e) => handleUpdateTeacher(t.teacher_id, { expiry_date: e.target.value })}
                              disabled={isSaving}
                              className="bg-slate-950 border border-slate-700 text-blue-300 font-mono font-bold px-2 py-1 rounded-lg text-xs"
                            />
                          </td>

                          <td className="p-4 text-right whitespace-nowrap">
                            <button
                              onClick={() => handleLoginAsTeacher(t)}
                              className="px-3.5 py-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-[11px] rounded-xl shadow-md transition-all flex items-center gap-1.5 ml-auto cursor-pointer"
                              title="Directly enter this teacher's dashboard without credentials"
                            >
                              <span>🔑</span>
                              <span>Login as Teacher</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* ==================== TAB 5: ZOOM ACCOUNTS TRACKER ======================= */}
        {/* ========================================================================= */}
        {!loading && activeTab === "zoom_accounts" && (
          <div className="space-y-6 animate-fadeIn">
            <div className="bg-[#0b132b] border border-blue-900/60 p-5 rounded-3xl shadow-xl space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <h2 className="text-sm sm:text-base font-black text-blue-300 flex items-center gap-2">
                    <span>🔍</span> Zoom Pro License Live Audit (Google Sheet Sync)
                  </h2>
                  <p className="text-[11px] text-gray-400 mt-0.5">
                    Zoom_Pool Sheet එකේ ඇති සියලුම Accounts පරීක්ෂා කර Basic වී ඇති ඒවායේ ACTIVE Status එක ස්වයංක්‍රීයව ඉවත් කරයි.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {zoomProReport && (
                    <button
                      onClick={() => setZoomProReport(null)}
                      className="px-3 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-gray-400 hover:text-white text-xs font-bold rounded-xl cursor-pointer transition"
                    >
                      ✕ Hide Report
                    </button>
                  )}
                  <button
                    onClick={handleCheckZoomProStatus}
                    disabled={isCheckingZoomPro}
                    className="px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:from-slate-800 disabled:to-slate-800 disabled:text-gray-500 text-white font-black text-xs rounded-xl shadow-lg transition-all flex items-center gap-2 cursor-pointer"
                  >
                    <span>{isCheckingZoomPro ? "⏳" : "🚀"}</span>
                    <span>{isCheckingZoomPro ? "Checking All Zoom Accounts..." : "Run Pro Status Check"}</span>
                  </button>
                </div>
              </div>

              {zoomProReport && (
                <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-4 space-y-4 animate-fadeIn">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                    <div className="flex items-center gap-3 text-xs font-mono">
                      <span className="px-2.5 py-1 bg-blue-950 border border-blue-800 text-blue-300 rounded-lg font-bold">
                        Total Checked: {zoomProReport.total_checked}
                      </span>
                      <span className="px-2.5 py-1 bg-emerald-950 border border-emerald-800 text-emerald-300 rounded-lg font-bold">
                        ✅ Pro (Active): {zoomProReport.active_count}
                      </span>
                      <span className="px-2.5 py-1 bg-rose-950 border border-rose-800 text-rose-300 rounded-lg font-bold">
                        ⚠️ Basic (Deactivated): {zoomProReport.deactivated_count}
                      </span>
                      {(zoomProReport.error_count || 0) > 0 && (
                        <span className="px-2.5 py-1 bg-amber-950 border border-amber-800 text-amber-300 rounded-lg font-bold">
                          ❗ Errors: {zoomProReport.error_count}
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-gray-500 font-mono">
                      Checked at: {new Date(zoomProReport.checked_at).toLocaleTimeString()}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-emerald-950/20 border border-emerald-900/50 rounded-xl p-3 space-y-2">
                      <h4 className="text-xs font-black text-emerald-400 flex items-center gap-1.5">
                        <span>🟢</span> Active Pro Accounts ({zoomProReport.active_accounts?.length || 0})
                      </h4>
                      {(!zoomProReport.active_accounts || zoomProReport.active_accounts.length === 0) ? (
                        <p className="text-[11px] text-gray-500 italic">No Pro accounts found.</p>
                      ) : (
                        <div className="max-h-48 overflow-y-auto space-y-1 pr-1">
                          {zoomProReport.active_accounts.map((acc, i) => (
                            <div key={i} className="flex items-center justify-between text-[11px] font-mono bg-slate-950/80 px-2.5 py-1.5 rounded-lg border border-emerald-900/40">
                              <span className="font-bold text-emerald-300">{acc.account_id}</span>
                              <span className="text-gray-400 truncate max-w-[180px]">{acc.email || acc.expire_date}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="bg-rose-950/20 border border-rose-900/50 rounded-xl p-3 space-y-2">
                      <h4 className="text-xs font-black text-rose-400 flex items-center justify-between gap-1.5">
                        <span className="flex items-center gap-1.5">
                          <span>🔴</span> Basic / Inactive Accounts ({zoomProReport.deactivated_accounts?.length || 0})
                        </span>
                        {(zoomProReport.urgent_reactivate_count || 0) > 0 && (
                          <span className="text-[10px] bg-amber-500 text-slate-950 font-black px-2 py-0.5 rounded-full animate-pulse">
                            🚨 {zoomProReport.urgent_reactivate_count} Need Reactivation!
                          </span>
                        )}
                      </h4>
                      {(!zoomProReport.deactivated_accounts || zoomProReport.deactivated_accounts.length === 0) ? (
                        <p className="text-[11px] text-emerald-400/80 italic">🎉 සියලුම Accounts Pro තත්ත්වයේ ඇත!</p>
                      ) : (
                        <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                          {zoomProReport.deactivated_accounts.map((acc, i) => {
                            const hasClasses =
                              acc.has_scheduled_classes ||
                              (Array.isArray(acc.upcoming_meetings) && acc.upcoming_meetings.length > 0);
                            return (
                              <div
                                key={i}
                                className={`text-[11px] font-mono p-2.5 rounded-lg border space-y-2 ${
                                  hasClasses
                                    ? "bg-rose-950/90 border-amber-500/80 ring-1 ring-amber-500/40"
                                    : "bg-slate-950/80 border-rose-900/40"
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2 flex-wrap">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="font-bold text-rose-300">{acc.account_id}</span>
                                    {acc.previous_status === "ACTIVE" && (
                                      <span className="text-[9px] bg-rose-900/80 text-rose-200 px-1.5 py-0.5 rounded">
                                        ACTIVE Cleared
                                      </span>
                                    )}
                                    {hasClasses ? (
                                      <span className="text-[9px] bg-amber-500 text-slate-950 font-black px-2 py-0.5 rounded animate-pulse">
                                        🚨 {acc.upcoming_count || acc.upcoming_meetings?.length} SCHEDULED CLASS! (REACTIVATE)
                                      </span>
                                    ) : (
                                      <span className="text-[9px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded">
                                        No Upcoming Classes
                                      </span>
                                    )}
                                  </div>
                                  <span className="text-gray-400 truncate max-w-[160px]">{acc.email || acc.plan}</span>
                                </div>

                                {hasClasses && Array.isArray(acc.upcoming_meetings) && acc.upcoming_meetings.length > 0 && (
                                  <div className="bg-slate-950/90 border-l-2 border-amber-500 rounded-r-md p-2 space-y-1">
                                    <div className="text-[9px] font-sans font-bold text-amber-400 uppercase tracking-wider">
                                      ⚠️ ඉදිරියට Schedule කර ඇති පන්ති (වහාම Pro කරන්න):
                                    </div>
                                    {acc.upcoming_meetings.map((m, mIdx) => {
                                      const localTime = m.start_time
                                        ? new Date(m.start_time).toLocaleString("en-LK", {
                                            timeZone: "Asia/Colombo",
                                            year: "numeric",
                                            month: "short",
                                            day: "numeric",
                                            hour: "2-digit",
                                            minute: "2-digit",
                                          })
                                        : "Time N/A";
                                      return (
                                        <div key={mIdx} className="text-[10px] text-amber-100 flex items-center justify-between gap-2 pt-0.5">
                                          <span className="truncate font-sans">📌 {m.topic}</span>
                                          <span className="text-amber-400 whitespace-nowrap font-bold">🕒 {localTime}</span>
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-[#0b132b] border border-slate-800 p-4 rounded-2xl flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-400 font-medium">Total Accounts</p>
                  <h3 className="text-2xl font-black text-blue-400 mt-1">{allZoomAccountsList.length}</h3>
                </div>
                <div className="w-10 h-10 bg-blue-950 border border-blue-900 rounded-xl flex items-center justify-center text-lg">🛡️</div>
              </div>

              <div className="bg-[#0b132b] border border-rose-900/50 p-4 rounded-2xl flex items-center justify-between">
                <div>
                  <p className="text-xs text-rose-300 font-medium">Expired (Renew Now)</p>
                  <h3 className="text-2xl font-black text-rose-400 mt-1">{zoomExpiredCount}</h3>
                </div>
                <div className="w-10 h-10 bg-rose-950 border border-rose-800 rounded-xl flex items-center justify-center text-lg">🔴</div>
              </div>

              <div className="bg-[#0b132b] border border-amber-900/50 p-4 rounded-2xl flex items-center justify-between">
                <div>
                  <p className="text-xs text-amber-300 font-medium">Expiring in 1-3 Days</p>
                  <h3 className="text-2xl font-black text-amber-400 mt-1">{zoomCriticalCount}</h3>
                </div>
                <div className="w-10 h-10 bg-amber-950 border border-amber-800 rounded-xl flex items-center justify-center text-lg">⚠️</div>
              </div>

              <div className="bg-[#0b132b] border border-emerald-900/50 p-4 rounded-2xl flex items-center justify-between">
                <div>
                  <p className="text-xs text-emerald-300 font-medium">Active &amp; Healthy</p>
                  <h3 className="text-2xl font-black text-emerald-400 mt-1">{zoomActiveCount}</h3>
                </div>
                <div className="w-10 h-10 bg-emerald-950 border border-emerald-800 rounded-xl flex items-center justify-center text-lg">🟢</div>
              </div>
            </div>

            <div className="bg-[#0b132b] border border-slate-800 p-4 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl">
              <div className="relative w-full md:w-96">
                <span className="absolute inset-y-0 left-3 flex items-center text-slate-400 text-sm">🔍</span>
                <input
                  type="text"
                  placeholder="Search Zoom Account (e.g. zoom16, email)..."
                  value={zoomSearchTerm}
                  onChange={(e) => setZoomSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-9 py-2.5 bg-slate-950 border-2 border-slate-800 focus:border-blue-500 rounded-xl text-xs font-mono font-bold text-white placeholder-slate-500 focus:outline-none transition-all shadow-inner"
                />
                {zoomSearchTerm && (
                  <button onClick={() => setZoomSearchTerm("")} className="absolute inset-y-0 right-3 flex items-center text-slate-400 hover:text-white text-xs cursor-pointer">✕</button>
                )}
              </div>

              <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto flex-wrap">
                <button
                  onClick={() => setZoomFilterType("all")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    zoomFilterType === "all" ? "bg-blue-600 text-white shadow-md shadow-blue-600/30 font-black" : "bg-slate-900 text-gray-400 hover:text-white"
                  }`}
                >
                  All ({allZoomAccountsList.length})
                </button>

                <button
                  onClick={() => setZoomFilterType("expired")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    zoomFilterType === "expired" ? "bg-rose-600 text-white font-black shadow-md shadow-rose-600/30" : "bg-rose-950/50 text-rose-300 border border-rose-800/60"
                  }`}
                >
                  <span>🔴 Expired</span>
                  <span className="bg-rose-900 px-1.5 py-0.2 rounded-full text-[10px]">{zoomExpiredCount}</span>
                </button>

                <button
                  onClick={() => setZoomFilterType("soon")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    zoomFilterType === "soon" ? "bg-amber-500 text-slate-950 font-black shadow-md shadow-amber-500/30" : "bg-amber-950/50 text-amber-300 border border-amber-800/60"
                  }`}
                >
                  <span>⚠️ 1-3 Days</span>
                  <span className="bg-amber-900 text-amber-200 px-1.5 py-0.2 rounded-full text-[10px]">{zoomCriticalCount}</span>
                </button>

                <button
                  onClick={() => setZoomFilterType("active")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    zoomFilterType === "active" ? "bg-emerald-600 text-white font-black" : "bg-slate-900 text-gray-400 hover:text-white"
                  }`}
                >
                  🟢 Active ({zoomActiveCount})
                </button>
              </div>
            </div>

            <div className="bg-[#0b132b]/60 border border-slate-900 rounded-3xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-900 bg-slate-950/80 text-gray-400 font-mono text-[11px]">
                      <th className="p-4">ACCOUNT ID</th>
                      <th className="p-4">CAPACITY</th>
                      <th className="p-4">EXPIRY STATUS (ORDERED BY URGENCY)</th>
                      <th className="p-4">EXPIRE DATE</th>
                      <th className="p-4">ACCOUNT STATUS</th>
                      <th className="p-4">ZOOM EMAIL</th>
                      <th className="p-4 text-right">CLASSES TODAY</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900/60 text-slate-300">
                    {filteredZoomAccounts.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center p-8 text-gray-500 italic">
                          කිසිදු Zoom Account එකක් මෙම කාණ්ඩයේ හමු නොවීය.
                        </td>
                      </tr>
                    ) : (
                      filteredZoomAccounts.map((acc, idx) => {
                        const isExpired = acc.daysLeft !== null && acc.daysLeft <= 0;
                        const isCritical = acc.daysLeft !== null && acc.daysLeft > 0 && acc.daysLeft <= 3;
                        const isCopied = copiedZoomAccId === acc.accId;

                        return (
                          <tr
                            key={idx}
                            className={`transition-colors ${
                              isExpired
                                ? "bg-rose-950/20 hover:bg-rose-950/40"
                                : isCritical
                                ? "bg-amber-950/15 hover:bg-amber-950/30"
                                : "hover:bg-slate-900/40"
                            }`}
                          >
                            <td className="p-4 font-mono font-bold whitespace-nowrap">
                              <button
                                onClick={() => handleCopyZoomAccountId(acc.accId)}
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-xs cursor-pointer transition ${
                                  isExpired
                                    ? "bg-rose-950 border-rose-800 text-rose-300 hover:text-white"
                                    : "bg-slate-950 border-slate-800 text-blue-400 hover:text-blue-300"
                                }`}
                              >
                                <span>⚡ {acc.accId}</span>
                                {isCopied ? <span className="text-[10px] text-emerald-400">✓</span> : <span className="text-[10px] opacity-60">📋</span>}
                              </button>
                            </td>

                            <td className="p-4 font-mono font-bold text-gray-300 whitespace-nowrap">
                              {acc.poolType}
                            </td>

                            <td className="p-4 whitespace-nowrap">
                              {acc.daysLeft !== null ? (
                                isExpired ? (
                                  <span className="px-2.5 py-1 bg-rose-950 border border-rose-600 text-rose-300 font-mono font-black rounded-lg text-[10px] inline-flex items-center gap-1.5 animate-pulse">
                                    <span>🔴 EXPIRED</span>
                                    <span>({Math.abs(acc.daysLeft)} days ago)</span>
                                  </span>
                                ) : isCritical ? (
                                  <span className="px-2.5 py-1 bg-amber-950 border border-amber-600 text-amber-300 font-mono font-black rounded-lg text-[10px] inline-flex items-center gap-1.5 animate-pulse">
                                    <span>⚠️ CRITICAL</span>
                                    <span>({acc.daysLeft} {acc.daysLeft === 1 ? "Day" : "Days"} left)</span>
                                  </span>
                                ) : acc.daysLeft <= 7 ? (
                                  <span className="px-2.5 py-1 bg-yellow-950/80 border border-yellow-700 text-yellow-300 font-mono font-bold rounded-lg text-[10px]">
                                    ⏱️ {acc.daysLeft} Days left
                                  </span>
                                ) : (
                                  <span className="px-2.5 py-1 bg-emerald-950 border border-emerald-700 text-emerald-400 font-mono font-bold rounded-lg text-[10px]">
                                    🟢 Active ({acc.daysLeft} Days)
                                  </span>
                                )
                              ) : (
                                <span className="text-gray-500 font-mono text-[11px]">N/A</span>
                              )}
                            </td>

                            <td className="p-4 font-mono font-bold text-amber-400 whitespace-nowrap">
                              {acc.expireDate || "Not Set"}
                            </td>

                            <td className="p-4 whitespace-nowrap">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-black ${
                                acc.status === "ACTIVE"
                                  ? "bg-emerald-950 text-emerald-400 border border-emerald-800"
                                  : "bg-rose-950 text-rose-400 border border-rose-800"
                              }`}>
                                {acc.status}
                              </span>
                            </td>

                            <td className="p-4 font-mono text-gray-400 max-w-xs truncate">
                              {acc.email || "N/A"}
                            </td>

                            <td className="p-4 text-right font-mono font-bold text-blue-300 whitespace-nowrap">
                              {acc.classesCount}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* MODAL PREVIEW FOR BANK SLIPS */}
        {slipModalTeacher && (() => {
          const slipUrl = getTeacherSlipUrl(slipModalTeacher);
          const isPdfSlip = slipUrl.toLowerCase().includes(".pdf");
          const pdfViewUrl = `/api/admin/view-slip?url=${encodeURIComponent(slipUrl)}`;
          const pdfDownloadUrl = `/api/admin/view-slip?url=${encodeURIComponent(slipUrl)}&download=1`;

          return (
            <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-fadeIn">
              <div className="bg-[#0b132b] border border-slate-800 w-full max-w-3xl rounded-3xl p-5 sm:p-6 space-y-4 shadow-2xl relative">
                <button
                  onClick={() => setSlipModalTeacher(null)}
                  className="absolute top-4 right-4 text-slate-400 hover:text-white bg-slate-900 p-2 rounded-xl border border-slate-800 text-xs cursor-pointer"
                >
                  ✕
                </button>

                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-800 pb-3 gap-2 pr-10">
                  <div>
                    <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                      <span>💳</span> Bank Slip Verification
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Teacher: <strong className="text-blue-400">{slipModalTeacher.teacher_name}</strong> (ID: <strong className="text-amber-400">{slipModalTeacher.teacher_id}</strong>)
                    </p>
                  </div>

                  {slipUrl && (
                    <button
                      onClick={() => window.open(isPdfSlip ? pdfViewUrl : slipUrl, "_blank")}
                      className="px-3 py-1.5 bg-blue-950/80 hover:bg-blue-900 border border-blue-700/80 text-blue-300 font-bold text-xs rounded-xl transition flex items-center gap-1.5 shadow-md cursor-pointer"
                    >
                      <span>🔍</span> Open in New Tab
                    </button>
                  )}
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3 flex flex-col items-center justify-center min-h-[300px] max-h-[540px] overflow-hidden relative">
                  {slipUrl ? (
                    isPdfSlip ? (
                      <div className="w-full space-y-3">
                        <iframe
                          src={pdfViewUrl}
                          title="Bank Slip PDF Preview"
                          className="w-full h-[430px] rounded-xl border border-slate-800 bg-white"
                        />
                        <div className="flex flex-wrap items-center justify-center gap-3">
                          <a
                            href={pdfViewUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-md transition"
                          >
                            🔍 Open Full PDF in New Tab ↗
                          </a>
                          <a
                            href={pdfDownloadUrl}
                            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-emerald-300 font-bold text-xs rounded-xl shadow-md transition"
                          >
                            ⬇️ Download PDF
                          </a>
                        </div>
                      </div>
                    ) : (
                      <img
                        src={slipUrl}
                        alt="Bank Slip Full"
                        onClick={() => window.open(slipUrl, "_blank")}
                        className="max-h-[500px] w-auto object-contain rounded-xl cursor-zoom-in"
                      />
                    )
                  ) : (
                    <div className="py-20 text-slate-500 text-xs italic">Slip image not available.</div>
                  )}
                </div>

                <div className="grid grid-cols-4 gap-3 pt-1">
                  <button
                    onClick={() => handleExtendDays(slipModalTeacher, 15)}
                    className="py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl transition shadow-md cursor-pointer"
                  >
                    +15D Approve
                  </button>
                  <button
                    onClick={() => handleExtendDays(slipModalTeacher, 30)}
                    className="py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-xl transition shadow-md cursor-pointer"
                  >
                    +30D Approve
                  </button>

                  {slipModalTeacher?.slip_status !== "DISMISSED" && (
                    <button
                      onClick={() => handleDismissSlip(slipModalTeacher)}
                      title="Dismiss slip without rejecting or changing payment status"
                      className="py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl transition shadow-md cursor-pointer"
                    >
                      🗑️ Dismiss
                    </button>
                  )}

                  <button
                    onClick={() => handleRejectSlip(slipModalTeacher)}
                    className="py-3 bg-rose-600/80 hover:bg-rose-600 text-white font-bold text-xs rounded-xl transition cursor-pointer"
                  >
                    ❌ Reject
                  </button>
                </div>
              </div>
            </div>
          );
        })()}

      </div>
    </div>
  );
}
