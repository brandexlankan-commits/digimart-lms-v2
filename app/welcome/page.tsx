"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";

// 🎯 Live Endpoints (Unchanged)
const N8N_SELF_REGISTER_WEBHOOK_URL = "https://n8n.epanthiya.com/webhook/register-new-teacher";
const R2_UPLOAD_ENDPOINT = "/api/admin/upload-r2";

interface FAQItem {
  question: string;
  answer: string;
  badge?: string;
}

const FAQ_LIST: FAQItem[] = [
  {
    question: "එක පන්තියකට සිසුන් කී දෙනෙකුට සම්බන්ධ විය හැකිද?",
    answer:
      "ඔබට ලැබෙන Zoom Pro ගිණුම හරහා එකවර සිසුන් 100 දෙනෙකු දක්වා (100 Participants) කිසිදු බාධාවකින් තොරව පන්තියට සම්බන්ධ කරගත හැක.",
    badge: "100 Participants",
  },
  {
    question: "පන්තියක් කොපමණ වේලාවක් (Duration) පැවැත්විය හැකිද?",
    answer:
      "සාමාන්‍ය Free Zoom ගිණුම්වල මෙන් මිනිත්තු 40ක කාල සීමාවක් (40-Min Limit) නොමැත. ඔබට පැය 2ක්, 3ක් හෝ පැය ගණනාවක් වුවද අඛණ්ඩව පන්තිය පැවැත්විය හැක.",
    badge: "Unlimited Time",
  },
  {
    question: "පන්තිය ආරම්භ වන්නේ (Open වන්නේ) කෙලින්ම Zoom App එකෙන්ද?",
    answer:
      "ඔව්! ඔබ Control Panel එකේ 'Start Class' බොත්තම එබූ සැණින් ඔබගේ පරිගණකයේ හෝ දුරකථනයේ ඇති Zoom App එක හරහා Host ලෙස පන්තිය ආරම්භ වේ. සිසුන්ටද සුපුරුදු Zoom Link එක හරහා Zoom App එකෙන්ම සම්බන්ධ විය හැක.",
    badge: "Zoom App",
  },
  {
    question: "YouTube හෝ Facebook Live Streaming පහසුකම තිබෙනවාද?",
    answer:
      "ඔව්, Zoom Pro ගිණුම් සතු Live Streaming (Custom Live Streaming / YouTube / Facebook Live) පහසුකම භාවිත කර ඔබගේ පන්තිය සජීවීව විකාශනය කළ හැක.",
    badge: "Live Stream",
  },
  {
    question: "පන්තිය අවසන් වූ පසු Recording Link එක ලැබෙන්නේ කොහොමද?",
    answer:
      "ඔබ පන්තිය පවත්වන විට Cloud Recording ස්වයංක්‍රීයව සක්‍රීය වේ. පන්තිය අවසන් වී පැය කිහිපයක් ඇතුළත Recording Link එක ඔබගේ Control Panel Dashboard එකට ස්වයංක්‍රීයවම ලැබෙන අතර, එතැනින් එක Click එකෙන් Copy කර WhatsApp හරහා සිසුන්ට යැවිය හැක.",
    badge: "Auto Cloud",
  },
  {
    question: "ගිණුම සාදන විට Profile Picture එකක් Upload කිරීම අනිවාර්ය ඇයි?",
    answer:
      "ඔබගේ Zoom Class එක නිර්මාණය වී සජීවීව ආරම්භ වන විට Zoom Host Profile එක ස්වයංක්‍රීයව ඔබගේ නමින් සහ ඡායාරූපයෙන් සැකසීමට අපගේ Automation පද්ධතියට Profile Picture එක අත්‍යවශ්‍ය වේ. එමගින් පන්තිය ආරම්භ කිරීමේදී කිසිදු තාක්ෂණික දෝෂයක් ඇති නොවේ.",
    badge: "Required Setup",
  },
  {
    question: "Bank Slip එක Upload කළ විගස Account එක Active වෙනවාද?",
    answer:
      "ඔව්! මුදල් තැන්පත් කර Bank Slip (Image හෝ PDF) Upload කළ සැණින් ඔබගේ ගිණුම ස්වයංක්‍රීයව Active (Paid) වන අතර ඒ මොහොතේම පන්ති Schedule කර ආරම්භ කළ හැක.",
    badge: "Instant Active",
  },
  {
    question: "මුදල් ගෙවීමට පෙර පද්ධතිය පරීක්ෂා කර බැලිය හැකිද?",
    answer:
      "ඔව්, 'නොමිලේ ගිණුමක් සාදා Dashboard එක බලන්න' බොත්තම හරහා නොමිලේ ගිණුමක් සාදා Control Panel එකේ පහසුකම් සියල්ල පරීක්ෂා කර බැලිය හැක.",
    badge: "Free Preview",
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Account & Profile Setup",
    sinhalaTitle: "ගිණුම සාදා Instant Active කරගන්න",
    desc: "ඔබගේ නම, WhatsApp අංකය සහ Profile Picture එක ලබා දී පැකේජය තෝරා Bank Slip එක Upload කළ සැණින් ගිණුම ස්වයංක්‍රීයව සක්‍රීය වේ.",
    icon: "🛡️",
    accent: "emerald",
    badge: "Instant Activation",
  },
  {
    step: "02",
    title: "10-Second Class Scheduling",
    sinhalaTitle: "තත්පර 10න් Zoom Class එක හදන්න",
    desc: "Control Panel එකට Log වී පන්තියේ නම, දිනය සහ වේලාව ලබා දුන් සැණින් 100 Participants Zoom Pro Link එක ස්වයංක්‍රීයව සෑදේ.",
    icon: "⚡",
    accent: "blue",
    badge: "Auto Zoom Link",
  },
  {
    step: "03",
    title: "1-Click Share & Live Teaching",
    sinhalaTitle: "සිසුන්ට Link එක යවා පන්තිය අරඹන්න",
    desc: "සෑදුණු Student Invite Link එක එක Click එකෙන් Copy කර WhatsApp Group වලට දමා, 'Start Class' ඔබා Zoom App එකෙන් පන්තිය පවත්වන්න.",
    icon: "🚀",
    accent: "purple",
    badge: "100 Participants",
  },
  {
    step: "04",
    title: "Auto Cloud Recording Delivery",
    sinhalaTitle: "Recording Link එක ඉබේම Dashboard එකට",
    desc: "පන්තිය අවසන් වූ පසු Cloud Recording Link එක ස්වයංක්‍රීයවම ඔබගේ Dashboard එකට එකතු වේ. නැවත Upload කිරීමට කාලය වැය නොවේ.",
    icon: "🎬",
    accent: "amber",
    badge: "Zero Manual Work",
  },
];

export default function LandingPage() {
  // Modal & Registration States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"paid" | "trial">("paid");
  const [selectedPackage, setSelectedPackage] = useState<15 | 30>(30);

  // Form States
  const [teacherName, setTeacherName] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [profileFile, setProfileFile] = useState<File | null>(null);
  const [profilePreview, setProfilePreview] = useState<string>("");
  const [slipFile, setSlipFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [createdCredentials, setCreatedCredentials] = useState<{
    teacher_id: string;
    username: string;
    password: string;
    expiry_date: string;
  } | null>(null);

  // Interactive Showcase States
  const [activeWorkflowIdx, setActiveWorkflowIdx] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [selectedFeatureTab, setSelectedFeatureTab] = useState<0 | 1 | 2 | 3>(0);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Auto-advance animated workflow demo
  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = setInterval(() => {
      setActiveWorkflowIdx((prev) => (prev + 1) % WORKFLOW_STEPS.length);
    }, 3600);
    return () => clearInterval(timer);
  }, [isAutoPlaying]);

  const openRegisterModal = (mode: "paid" | "trial", pkgDays: 15 | 30 = 30) => {
    setModalMode(mode);
    setSelectedPackage(pkgDays);
    setFormError(null);
    setCreatedCredentials(null);
    setIsModalOpen(true);
  };

  const formatWhatsAppPhone = (rawNum: string) => {
    const digits = String(rawNum || "").replace(/\D/g, "");
    if (!digits) return "";
    if (digits.startsWith("0") && digits.length === 10) return "94" + digits.slice(1);
    if (digits.length === 9 && digits.startsWith("7")) return "94" + digits;
    return digits;
  };

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setProfileFile(file);
      setProfilePreview(URL.createObjectURL(file));
      setFormError(null);
    }
  };

  const handleRegistrationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!teacherName.trim()) {
      setFormError("කරුණාකර ඔබගේ නම ඇතුළත් කරන්න.");
      return;
    }

    const formattedWa = formatWhatsAppPhone(whatsappNumber);
    if (!formattedWa || formattedWa.length < 11) {
      setFormError("කරුණාකර නිවැරදි WhatsApp දුරකථන අංකයක් ඇතුළත් කරන්න (උදා: 0771234567).");
      return;
    }

    // 🎯 MANDATORY PROFILE PICTURE CHECK (Prevents Zoom start workflow failure)
    if (!profileFile) {
      setFormError(
        "⚠️ Profile Picture එක අනිවාර්ය වේ! Zoom Class එක සාර්ථකව ආරම්භ වීමට කරුණාකර ඔබගේ ඡායාරූපයක් (Profile Picture) තෝරන්න."
      );
      return;
    }

    if (modalMode === "paid" && !slipFile) {
      setFormError("කරුණාකර ඔබගේ Bank Transfer Slip එක Upload කරන්න.");
      return;
    }

    setIsSubmitting(true);

    try {
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      const generatedTeacherId = `teach_${Date.now().toString().slice(-4)}${randomSuffix.toString().slice(0, 2)}`;
      const cleanName = teacherName.trim().split(" ")[0].toLowerCase().replace(/[^a-z]/g, "") || "teacher";
      const generatedUsername = `${cleanName}${Math.floor(10 + Math.random() * 89)}`;
      const generatedPassword = Math.floor(100000 + Math.random() * 900000).toString();

      // 1. Upload Mandatory Profile Picture to R2
      const profileFormData = new FormData();
      profileFormData.append("file", profileFile);
      profileFormData.append("teacher_id", generatedTeacherId);

      const profileUploadRes = await fetch(R2_UPLOAD_ENDPOINT, {
        method: "POST",
        body: profileFormData,
      });

      const profileUploadData = await profileUploadRes.json().catch(() => ({}));
      if (!profileUploadRes.ok || !profileUploadData.url) {
        throw new Error(
          profileUploadData.details || profileUploadData.error || "Profile Picture Upload කිරීම අසාර්ථක විය."
        );
      }

      const profileUrl = profileUploadData.url;

      // 2. Upload Bank Slip if Paid Mode
      let slipUrl = "";
      if (modalMode === "paid" && slipFile) {
        const slipFormData = new FormData();
        slipFormData.append("file", slipFile);
        slipFormData.append("teacher_id", `${generatedTeacherId}_slip`);

        const slipUploadRes = await fetch(R2_UPLOAD_ENDPOINT, {
          method: "POST",
          body: slipFormData,
        });

        const slipUploadData = await slipUploadRes.json().catch(() => ({}));
        if (!slipUploadRes.ok || !slipUploadData.url) {
          throw new Error(
            slipUploadData.details || slipUploadData.error || "Bank Slip Upload කිරීම අසාර්ථක විය."
          );
        }
        slipUrl = slipUploadData.url;
      }

      // 3. Calculate Expiry Date
      const expDate = new Date();
      if (modalMode === "paid") {
        expDate.setDate(expDate.getDate() + selectedPackage);
      } else {
        expDate.setDate(expDate.getDate() + 1);
      }
      const expiryDateStr = expDate.toISOString().split("T")[0];

      // 4. Register Teacher via Webhook
      const regRes = await fetch(N8N_SELF_REGISTER_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teacher_id: generatedTeacherId,
          teacher_name: teacherName.trim(),
          username: generatedUsername,
          password: generatedPassword,
          whatsapp_number: formattedWa,
          zoom_account_status: "Active",
          payment_status: modalMode === "paid" ? "Paid" : "UNPAID",
          slip_status: modalMode === "paid" ? "Pending" : "",
          slip_url: slipUrl,
          expiry_date: expiryDateStr,
          profile_picture_url: profileUrl,
          max_concurrent_hosts: 1,
        }),
      });

      if (!regRes.ok) {
        throw new Error("ගිණුම සැකසීමේදී සේවාදායක දෝෂයක් ඇති විය. කරුණාකර නැවත උත්සාහ කරන්න.");
      }

      // Save to localStorage for quick login
      try {
        localStorage.setItem("teacher_id", generatedTeacherId);
        localStorage.setItem("teacher_name", teacherName.trim());
        localStorage.setItem("teacher_username", generatedUsername);
      } catch (storageErr) {
        console.error(storageErr);
      }

      setCreatedCredentials({
        teacher_id: generatedTeacherId,
        username: generatedUsername,
        password: generatedPassword,
        expiry_date: expiryDateStr,
      });
    } catch (err: any) {
      setFormError(err.message || "දෝෂයක් සිදුවිය. කරුණාකර නැවත උත්සාහ කරන්න.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const FEATURE_DETAILS = [
    {
      icon: "🚀",
      title: "100 Participants Zoom Pro",
      subtitle: "මිනිත්තු 40 Limit නැතුව පැය ගණනක් පන්ති පවත්වන්න",
      description:
        "සිසුන් 100 දෙනෙකු දක්වා කිසිදු බාධාවකින් හෝ මිනිත්තු 40න් විසන්ධි වීමකින් තොරව අඛණ්ඩව පන්ති පැවැත්විය හැක. ඔබගේ නමින්ම Host Profile එක සැකසෙන නිසා සිසුන්ට වෘත්තීයමය අත්දැකීමක් ලැබේ.",
      highlights: [
        "සිසුන් 100 දක්වා සජීවී සහභාගීත්වය (100 Participants)",
        "මිනිත්තු 40 Limit නොමැතිව පැය ගණනක් පන්ති කිරීමේ හැකියාව",
        "YouTube / Facebook Live Streaming සහ Co-Host පහසුකම්",
        "ඔබගේම නමින් සහ Profile Picture එකෙන් Host වීම",
      ],
      previewBadge: "ZOOM PRO 100P • UNLIMITED DURATION",
    },
    {
      icon: "🎬",
      title: "Auto Cloud Recordings",
      subtitle: "Recording Download / Upload කරන්න මහන්සි වෙන්න ඕන නෑ",
      description:
        "ඔබ පන්තිය පවත්වන අතරතුර Zoom Cloud එකේ පන්තිය ස්වයංක්‍රීයව Record වේ. පන්තිය අවසන් වූ පසු Recording Link එක කෙලින්ම ඔබගේ Control Panel එකට පැමිණේ.",
      highlights: [
        "පන්තිය අවසන් වූ පසු Recording Link එක Dashboard එකටම ලැබේ",
        "1-Click Copy බොත්තම ඔබා සිසුන්ගේ WhatsApp Group එකට යැවිය හැක",
        "පරිගණකයේ Storage ඉඩ වැය නොවේ (100% Cloud Hosted)",
        "පැරණි පන්තිවල Recordings පිළිවෙලට Dashboard එකේ ගබඩා වී පවතී",
      ],
      previewBadge: "AUTO CLOUD RECORDING • 1-CLICK SHARE",
    },
    {
      icon: "⚡",
      title: "10-Second Scheduling",
      subtitle: "තත්පර 10න් Zoom Link එක හදාගෙන ළමයින්ට යවන්න",
      description:
        "වෙනම Zoom Account වලට Log වෙමින් Links හදන්න අවශ්‍ය නැහැ. Control Panel එකේ පන්තියේ නම, දිනය සහ වේලාව දුන් සැණින් Student Link එක සහ Start Button එක සූදානම් වේ.",
      highlights: [
        "පන්තියේ නම, දිනය සහ වේලාව පමණක් ලබා දී Link එක සාදන්න",
        "සිසුන්ට යවන Invitation Message එක 1-Click එකෙන් Copy කරගන්න",
        "පන්තිය ආරම්භ කිරීමට 'Start Class' එබූ විට Zoom App එක Open වේ",
        "ජංගම දුරකථනයෙන් (Mobile) සහ පරිගණකයෙන් පහසුවෙන් භාවිත කළ හැක",
      ],
      previewBadge: "10-SECOND SETUP • MOBILE & PC READY",
    },
    {
      icon: "🛡️",
      title: "Instant Slip Activation",
      subtitle: "Admin Approval එනකල් බලන් ඉන්න ඕන නැහැ",
      description:
        "මුදල් තැන්පත් කර Bank Slip එක Upload කළ සැණින් පද්ධතිය මගින් ඔබගේ ගිණුම ස්වයංක්‍රීයව සක්‍රීය (Active) කරයි. ඒ මොහොතේම ඔබට පන්ති පැවැත්වීම ආරම්භ කළ හැක.",
      highlights: [
        "Bank Slip (JPG, PNG හෝ PDF) Upload කළ සැණින් Auto-Active වේ",
        "පැය 24 පුරා ඕනෑම වේලාවක ගිණුම සක්‍රීය හෝ Renew කරගත හැක",
        "Expiry Date එක අවසන් වීමට පෙර WhatsApp මගින් දැනුම් දෙනු ලැබේ",
        "ගැටලුවක් ඇති වුවහොත් 24/7 තාක්ෂණික සහාය ලබා ගත හැක",
      ],
      previewBadge: "24/7 INSTANT ACTIVATION • ZERO WAITING",
    },
  ];

  return (
    <div className="min-h-screen bg-[#050814] text-white font-sans selection:bg-blue-600/40 overflow-x-hidden">
      {/* Custom Keyframe Animations */}
      <style jsx global>{`
        @keyframes floatSlow {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }
        @keyframes pulseGlow {
          0%, 100% { opacity: 0.45; transform: scale(1); }
          50% { opacity: 0.85; transform: scale(1.04); }
        }
        @keyframes progressSlide {
          0% { width: 0%; }
          100% { width: 100%; }
        }
        .animate-float-slow {
          animation: floatSlow 4.5s ease-in-out infinite;
        }
        .animate-pulse-glow {
          animation: pulseGlow 5s ease-in-out infinite;
        }
        .animate-progress-bar {
          animation: progressSlide 3.6s linear infinite;
        }
      `}</style>

      {/* Ambient Background Glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[780px] h-[420px] bg-blue-600/15 blur-[130px] rounded-full animate-pulse-glow" />
        <div className="absolute top-[45%] -left-32 w-[450px] h-[450px] bg-emerald-600/10 blur-[130px] rounded-full" />
        <div className="absolute bottom-10 -right-32 w-[500px] h-[500px] bg-indigo-600/15 blur-[130px] rounded-full" />
      </div>

      {/* NAVBAR */}
      <header className="sticky top-0 z-40 bg-[#050814]/85 backdrop-blur-xl border-b border-slate-900/90">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center font-black text-slate-950 text-base shadow-lg shadow-blue-600/25">
              D
            </div>
            <div>
              <span className="font-black text-sm sm:text-base tracking-tight text-white block leading-none">
                Digimart <span className="text-blue-400">Control Panel</span>
              </span>
              <span className="text-[10px] text-gray-400 font-mono">
                Automated Zoom &amp; Recording Platform
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href="#how-it-works"
              className="hidden md:inline-block px-3 py-1.5 text-xs font-semibold text-gray-300 hover:text-white transition"
            >
              වැඩ කරන ආකාරය
            </a>
            <a
              href="#packages"
              className="hidden sm:inline-block px-3 py-1.5 text-xs font-semibold text-gray-300 hover:text-white transition"
            >
              Packages
            </a>
            <a
              href="#faq"
              className="hidden md:inline-block px-3 py-1.5 text-xs font-semibold text-gray-300 hover:text-white transition"
            >
              Q &amp; A
            </a>
            <Link
              href="/login"
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-blue-300 transition shadow-md"
            >
              🔑 Teacher Login
            </Link>
          </div>
        </div>
      </header>

      <main className="relative z-10">
        {/* ================================================================= */}
        {/* HERO SECTION                                                      */}
        {/* ================================================================= */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-14 text-center space-y-7">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-950/70 border border-blue-800/70 text-blue-300 text-xs font-bold shadow-md">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>ශ්‍රී ලංකාවේ ගුරුවරුන් 500+ කට අධික පිරිසකගේ විශ්වාසය දිනූ පද්ධතිය</span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight leading-tight max-w-4xl mx-auto">
            ඔබගේ Zoom පන්ති{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-300 to-emerald-400">
              තත්පර 10න් Schedule
            </span>{" "}
            කර ස්වයංක්‍රීයව පවත්වන්න
          </h1>

          {/* 🎯 UPDATED TO 100 PARTICIPANTS */}
          <p className="text-sm sm:text-lg text-gray-300 max-w-2xl mx-auto leading-relaxed">
            <strong className="text-white">100 Participants Zoom Pro</strong> පහසුකම, ස්වයංක්‍රීය{" "}
            <strong className="text-blue-300">Cloud Recording Links</strong>, සහ ඔබේ නමින්ම පන්ති
            පැවැත්වීමේ හැකියාව එකම Dashboard එකකින්.
          </p>

          {/* PRIMARY CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <button
              onClick={() => openRegisterModal("paid", 30)}
              className="w-full sm:w-auto px-7 py-4 rounded-2xl bg-gradient-to-r from-blue-600 via-cyan-600 to-emerald-500 hover:from-blue-500 hover:to-emerald-400 text-white font-black text-sm shadow-xl shadow-blue-600/25 transition-all transform hover:-translate-y-0.5 cursor-pointer flex items-center justify-center gap-2.5"
            >
              <span>💳</span>
              <span>දැන්ම Account එක සාදා Active කරගන්න</span>
            </button>

            <button
              onClick={() => openRegisterModal("trial", 30)}
              className="w-full sm:w-auto px-7 py-4 rounded-2xl bg-[#130c2e] hover:bg-[#1c1242] border border-purple-600/70 text-purple-200 font-bold text-sm shadow-xl shadow-purple-900/20 transition-all transform hover:-translate-y-0.5 cursor-pointer flex items-center justify-center gap-2.5"
            >
              <span>👀</span>
              <span>නොමිලේ ගිණුමක් සාදා Dashboard එක බලන්න</span>
            </button>
          </div>

          {/* TRUST BADGES */}
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-8 pt-3 text-xs text-gray-400 font-medium">
            <span className="flex items-center gap-1.5">✅ 100 Participants Zoom Pro</span>
            <span className="flex items-center gap-1.5">✅ No 40-Min Time Limit</span>
            <span className="flex items-center gap-1.5">✅ Instant Bank Slip Activation</span>
            <span className="flex items-center gap-1.5">✅ 24/7 Support</span>
          </div>
        </section>

        {/* ================================================================= */}
        {/* VIDEO DEMO SECTION                                                */}
        {/* ================================================================= */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-16">
          <div className="bg-[#0b1124]/90 border border-slate-800/90 rounded-3xl p-4 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2.5">
                <span className="text-xl">📽️</span>
                <h2 className="text-sm sm:text-base font-black text-blue-300">
                  Control Panel එක වැඩ කරන ආකාරය (1 Min Demo)
                </h2>
              </div>
              <span className="text-xs font-mono text-gray-400 bg-slate-900 px-3 py-1 rounded-lg border border-slate-800">
                YouTube Tutorial
              </span>
            </div>

            <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 shadow-inner">
              <iframe
                className="w-full h-full"
                src="https://www.youtube.com/embed/4vaWvjBITII"
                title="Digimart Control Panel Demo"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* INTERACTIVE FEATURE CARDS + DEEP-DIVE EXPLANATION                 */}
        {/* ================================================================= */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-20 space-y-8">
          <div className="text-center space-y-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-blue-400">
              POWERFUL FEATURES FOR TEACHERS
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              ඔබගේ ඉගැන්වීම පහසු කරන විශේෂාංග
            </h2>
            <p className="text-xs sm:text-sm text-gray-400">
              පහත Card එකක් මත Click කර එම පහසුකම ක්‍රියාත්මක වන ආකාරය සවිස්තරාත්මකව බලන්න
            </p>
          </div>

          {/* 4 INTERACTIVE FEATURE TABS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {FEATURE_DETAILS.map((feat, idx) => {
              const isSelected = selectedFeatureTab === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedFeatureTab(idx as 0 | 1 | 2 | 3)}
                  className={`text-left p-5 rounded-3xl border transition-all duration-300 cursor-pointer relative overflow-hidden group ${
                    isSelected
                      ? "bg-gradient-to-b from-blue-950/90 to-[#0b132b] border-blue-500 shadow-xl shadow-blue-600/15 -translate-y-1"
                      : "bg-[#0a1022]/90 border-slate-800/90 hover:border-slate-700 hover:bg-[#0d152d]"
                  }`}
                >
                  {isSelected && (
                    <span className="absolute top-3 right-3 text-[10px] font-mono font-black bg-blue-500 text-slate-950 px-2 py-0.5 rounded-full">
                      ACTIVE
                    </span>
                  )}
                  <div className="text-2xl mb-3 transform group-hover:scale-110 transition-transform">
                    {feat.icon}
                  </div>
                  <h3 className="text-base font-black text-white mb-1.5">{feat.title}</h3>
                  <p className="text-xs text-gray-400 leading-relaxed">{feat.subtitle}</p>
                </button>
              );
            })}
          </div>

          {/* EXPANDED FEATURE DETAIL PANEL */}
          <div className="bg-gradient-to-br from-[#0b132b] via-[#091024] to-[#0d1936] border border-blue-800/50 rounded-3xl p-6 sm:p-8 shadow-2xl transition-all">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-950 border border-blue-700/70 text-blue-300 font-mono text-[11px] font-bold">
                  <span>{FEATURE_DETAILS[selectedFeatureTab].icon}</span>
                  <span>{FEATURE_DETAILS[selectedFeatureTab].previewBadge}</span>
                </div>

                <h3 className="text-xl sm:text-2xl font-black text-white">
                  {FEATURE_DETAILS[selectedFeatureTab].title} — ක්‍රියාත්මක වන ආකාරය
                </h3>

                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                  {FEATURE_DETAILS[selectedFeatureTab].description}
                </p>

                <ul className="space-y-2.5 pt-1">
                  {FEATURE_DETAILS[selectedFeatureTab].highlights.map((point, pIdx) => (
                    <li key={pIdx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-200">
                      <span className="text-emerald-400 font-black mt-0.5">✓</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* GRAPHICAL FEATURE MINI-PREVIEW CARD */}
              <div className="lg:col-span-5">
                <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-inner animate-float-slow">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    </div>
                    <span className="text-[10px] font-mono text-gray-400">lms.epanthiya.com</span>
                  </div>

                  {selectedFeatureTab === 0 && (
                    <div className="space-y-3 font-mono text-xs">
                      <div className="p-3 rounded-xl bg-blue-950/50 border border-blue-800/60 flex items-center justify-between">
                        <span className="text-blue-300 font-bold">Zoom License Tier</span>
                        <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">
                          100 Participants Pro
                        </span>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5">
                        <div className="flex justify-between text-[11px]">
                          <span className="text-gray-400">Time Limit:</span>
                          <span className="text-emerald-400 font-bold">Unlimited (No 40m Cut)</span>
                        </div>
                        <div className="flex justify-between text-[11px]">
                          <span className="text-gray-400">Host Profile:</span>
                          <span className="text-white font-bold">Your Name &amp; Photo</span>
                        </div>
                        <div className="flex justify-between text-[11px]">
                          <span className="text-gray-400">Live Streaming:</span>
                          <span className="text-purple-300 font-bold">YouTube / FB Supported</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {selectedFeatureTab === 1 && (
                    <div className="space-y-3 text-xs">
                      <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-800/60 space-y-1">
                        <span className="text-[10px] font-mono text-emerald-400 font-bold">
                          ● CLOUD RECORDING READY
                        </span>
                        <p className="font-bold text-white">2026 A/L Theory - Unit 04</p>
                        <p className="text-[11px] text-gray-400 font-mono">Duration: 02h 15m • HD 1080p</p>
                      </div>
                      <div className="w-full py-2.5 rounded-xl bg-blue-600 text-center font-bold text-white text-xs shadow-md">
                        📋 1-Click Copy Recording Link for Students
                      </div>
                    </div>
                  )}

                  {selectedFeatureTab === 2 && (
                    <div className="space-y-2.5 text-xs">
                      <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex justify-between items-center">
                        <span className="text-gray-400">Class Topic:</span>
                        <span className="font-bold text-white">Revision Paper Class</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex justify-between items-center">
                        <span className="text-gray-400">Date &amp; Time:</span>
                        <span className="font-mono text-blue-300 font-bold">Today • 07:30 PM</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <div className="py-2 rounded-xl bg-emerald-600 text-center font-black text-white">
                          ▶️ Start Class
                        </div>
                        <div className="py-2 rounded-xl bg-slate-800 border border-slate-700 text-center font-bold text-blue-300">
                          🔗 Copy Link
                        </div>
                      </div>
                    </div>
                  )}

                  {selectedFeatureTab === 3 && (
                    <div className="space-y-3 text-xs">
                      <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-700/60 flex items-center justify-between">
                        <span className="text-amber-300 font-bold">📄 Bank_Slip.jpg</span>
                        <span className="text-[10px] font-mono bg-emerald-500 text-slate-950 font-black px-2 py-0.5 rounded">
                          VERIFIED AUTO
                        </span>
                      </div>
                      <div className="p-3 rounded-xl bg-emerald-950/50 border border-emerald-700/60 text-center space-y-1">
                        <p className="font-black text-emerald-300">✅ Account Status: PAID &amp; ACTIVE</p>
                        <p className="text-[11px] text-gray-300">
                          ඔබට දැන්ම පන්ති Schedule කර ආරම්භ කළ හැක!
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* ANIMATED VISUAL WORKFLOW (HOW IT WORKS STEP-BY-STEP)              */}
        {/* ================================================================= */}
        <section id="how-it-works" className="max-w-6xl mx-auto px-4 sm:px-6 pb-20 space-y-8">
          <div className="text-center space-y-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">
              LIVE AUTOMATION PIPELINE
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              පද්ධතිය ස්වයංක්‍රීයව වැඩ කරන ආකාරය (Step-by-Step)
            </h2>
            <p className="text-xs sm:text-sm text-gray-400">
              Account එක සෑදීමේ සිට සිසුන්ට Recording Link එක ලැබෙන තෙක් සියල්ල සිදුවන ආකාරය
            </p>
          </div>

          <div className="bg-[#090f22] border border-slate-800/90 rounded-3xl p-5 sm:p-8 shadow-2xl space-y-6">
            {/* Step Progress Pills */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {WORKFLOW_STEPS.map((item, idx) => {
                const isActive = activeWorkflowIdx === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setActiveWorkflowIdx(idx);
                      setIsAutoPlaying(false);
                    }}
                    className={`p-4 rounded-2xl border text-left transition-all relative overflow-hidden cursor-pointer ${
                      isActive
                        ? "bg-slate-900 border-blue-500 shadow-lg shadow-blue-600/15"
                        : "bg-slate-950/60 border-slate-800/80 hover:border-slate-700 opacity-75 hover:opacity-100"
                    }`}
                  >
                    {isActive && isAutoPlaying && (
                      <div className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-blue-500 to-emerald-400 animate-progress-bar" />
                    )}
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-mono font-black text-blue-400">
                        STEP {item.step}
                      </span>
                      <span className="text-lg">{item.icon}</span>
                    </div>
                    <p className="text-xs font-black text-white line-clamp-1">{item.sinhalaTitle}</p>
                    <span className="inline-block mt-2 text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-gray-300">
                      {item.badge}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Animated Visual Stage */}
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-6 space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/70 border border-emerald-700/60 text-emerald-300 text-xs font-mono font-bold">
                  <span>STEP {WORKFLOW_STEPS[activeWorkflowIdx].step}</span>
                  <span>•</span>
                  <span>{WORKFLOW_STEPS[activeWorkflowIdx].title}</span>
                </div>

                <h3 className="text-xl sm:text-2xl font-black text-white">
                  {WORKFLOW_STEPS[activeWorkflowIdx].sinhalaTitle}
                </h3>

                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                  {WORKFLOW_STEPS[activeWorkflowIdx].desc}
                </p>

                <div className="pt-2 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsAutoPlaying(!isAutoPlaying)}
                    className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-gray-300 cursor-pointer"
                  >
                    {isAutoPlaying ? "⏸️ Pause Animation" : "▶️ Auto-Play Steps"}
                  </button>
                  <button
                    type="button"
                    onClick={() => openRegisterModal("paid", 30)}
                    className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white cursor-pointer"
                  >
                    දැන්ම ආරම්භ කරන්න →
                  </button>
                </div>
              </div>

              {/* Live Animated Graphic Box */}
              <div className="lg:col-span-6">
                <div className="bg-gradient-to-br from-[#0d1633] to-[#080d1e] border border-blue-900/60 rounded-2xl p-5 min-h-[210px] flex flex-col justify-center relative overflow-hidden">
                  {activeWorkflowIdx === 0 && (
                    <div className="space-y-3 animate-fadeIn">
                      <div className="flex items-center gap-3 bg-slate-900/90 p-3 rounded-xl border border-slate-800">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-emerald-400 flex items-center justify-center font-black text-slate-950">
                          👤
                        </div>
                        <div className="flex-1">
                          <div className="text-xs font-bold text-white">Teacher Profile + Photo Uploaded</div>
                          <div className="text-[11px] text-emerald-400 font-mono">✓ Host Identity Verified</div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between bg-emerald-950/60 p-3 rounded-xl border border-emerald-700/70">
                        <span className="text-xs font-bold text-emerald-300">⚡ Instant Slip Activation</span>
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-500 text-slate-950 font-mono font-black text-[10px]">
                          ACTIVE NOW
                        </span>
                      </div>
                    </div>
                  )}

                  {activeWorkflowIdx === 1 && (
                    <div className="space-y-3 animate-fadeIn font-mono text-xs">
                      <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 flex justify-between items-center">
                        <span className="text-gray-400">1. Class Name:</span>
                        <span className="text-white font-bold">2026 Biology Theory</span>
                      </div>
                      <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 flex justify-between items-center">
                        <span className="text-gray-400">2. Schedule Time:</span>
                        <span className="text-blue-400 font-bold">08:00 PM (100p Pro)</span>
                      </div>
                      <div className="bg-blue-950/70 p-3 rounded-xl border border-blue-600/60 text-center text-blue-200 font-bold">
                        ✨ Zoom Meeting Link Generated in 10 Seconds!
                      </div>
                    </div>
                  )}

                  {activeWorkflowIdx === 2 && (
                    <div className="space-y-3 animate-fadeIn text-xs">
                      <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 flex items-center justify-between">
                        <div>
                          <span className="text-[10px] font-mono text-purple-400 block">STUDENT INVITE LINK</span>
                          <span className="font-mono text-gray-300">https://us06web.zoom.us/j/894...</span>
                        </div>
                        <span className="px-2.5 py-1 rounded-lg bg-blue-600 text-white font-bold text-[11px]">
                          📋 Copied!
                        </span>
                      </div>
                      <div className="bg-emerald-950/50 p-3 rounded-xl border border-emerald-700/60 flex items-center justify-between">
                        <span className="text-emerald-300 font-bold">🎥 Host Started via Zoom App</span>
                        <span className="font-mono text-[11px] text-white">👥 84 / 100 Joined</span>
                      </div>
                    </div>
                  )}

                  {activeWorkflowIdx === 3 && (
                    <div className="space-y-3 animate-fadeIn text-xs">
                      <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 flex items-center justify-between">
                        <span className="text-gray-300">🏁 Class Ended</span>
                        <span className="text-amber-400 font-mono font-bold">Processing Cloud Video...</span>
                      </div>
                      <div className="bg-amber-950/40 p-3 rounded-xl border border-amber-600/60 flex items-center justify-between">
                        <div>
                          <span className="text-amber-300 font-bold block">🎬 Recording Link Ready!</span>
                          <span className="text-[11px] text-gray-400">Available in your Dashboard</span>
                        </div>
                        <span className="px-2.5 py-1 rounded-lg bg-amber-500 text-slate-950 font-black text-[10px]">
                          SHARE LINK
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* PACKAGES SECTION (100 PARTICIPANTS)                               */}
        {/* ================================================================= */}
        <section id="packages" className="max-w-5xl mx-auto px-4 sm:px-6 pb-20 space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-2xl sm:text-4xl font-black text-white">
              සරල සහ පහසු පැකේජ (Packages)
            </h2>
            <p className="text-xs sm:text-sm text-gray-400">
              ඔබට ගැලපෙන පැකේජය තෝරා දැන්ම ආරම්භ කරන්න
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* STARTER PACKAGE - 15 DAYS */}
            <div className="bg-[#0a1022] border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-xl hover:border-slate-700 transition">
              <div className="space-y-4">
                <span className="text-xs font-black uppercase tracking-wider text-blue-400">
                  STARTER PACKAGE
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl sm:text-4xl font-black text-white">LKR 700</span>
                  <span className="text-xs text-gray-400">/ 15 Days</span>
                </div>

                {/* 🎯 UPDATED TO 100 PARTICIPANTS */}
                <ul className="space-y-3 pt-3 text-xs sm:text-sm text-gray-300">
                  <li className="flex items-center gap-2.5">
                    <span className="text-emerald-400">✅</span>
                    <span>100 Participants Zoom Pro Access</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="text-emerald-400">✅</span>
                    <span>Unlimited Classes for 15 Days</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="text-emerald-400">✅</span>
                    <span>Automatic Cloud Recordings</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="text-emerald-400">✅</span>
                    <span>24/7 Technical Support</span>
                  </li>
                </ul>
              </div>

              <button
                onClick={() => openRegisterModal("paid", 15)}
                className="w-full py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs sm:text-sm transition cursor-pointer"
              >
                15 Days පැකේජය තෝරන්න →
              </button>
            </div>

            {/* MONTHLY PRO PACKAGE - 30 DAYS */}
            <div className="bg-gradient-to-b from-[#0d1736] to-[#0a1022] border-2 border-blue-600/80 rounded-3xl p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-2xl shadow-blue-600/15 relative">
              <span className="absolute top-5 right-5 px-3 py-1 rounded-full bg-emerald-500 text-slate-950 font-black text-[10px] uppercase tracking-wider">
                MOST POPULAR
              </span>

              <div className="space-y-4">
                <span className="text-xs font-black uppercase tracking-wider text-emerald-400">
                  MONTHLY PRO PACKAGE
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl sm:text-4xl font-black text-white">LKR 1,400</span>
                  <span className="text-xs text-gray-400">/ 30 Days</span>
                </div>

                {/* 🎯 UPDATED TO 100 PARTICIPANTS */}
                <ul className="space-y-3 pt-3 text-xs sm:text-sm text-gray-200">
                  <li className="flex items-center gap-2.5">
                    <span className="text-emerald-400">✅</span>
                    <span>100 Participants Zoom Pro Access</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="text-emerald-400">✅</span>
                    <span>Unlimited Classes for 30 Days</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="text-emerald-400">✅</span>
                    <span>Automatic Cloud Recordings</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="text-emerald-400">✅</span>
                    <span>Priority Support &amp; Instant Setup</span>
                  </li>
                </ul>
              </div>

              <button
                onClick={() => openRegisterModal("paid", 30)}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-emerald-500 hover:from-blue-500 hover:to-emerald-400 text-white font-black text-xs sm:text-sm shadow-lg transition cursor-pointer"
              >
                30 Days පැකේජය තෝරන්න →
              </button>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* Q & A (FREQUENTLY ASKED QUESTIONS) SECTION                        */}
        {/* ================================================================= */}
        <section id="faq" className="max-w-4xl mx-auto px-4 sm:px-6 pb-24 space-y-8">
          <div className="text-center space-y-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-purple-400">
              QUESTIONS &amp; ANSWERS (Q &amp; A)
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              නිතර අසන ප්‍රශ්න සහ පිළිතුරු
            </h2>
            <p className="text-xs sm:text-sm text-gray-400">
              පද්ධතිය භාවිතා කිරීමට පෙර ඔබට ඇති විය හැකි ගැටලු සඳහා පැහැදිලි පිළිතුරු
            </p>
          </div>

          <div className="space-y-3">
            {FAQ_LIST.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  className={`rounded-2xl border transition-all overflow-hidden ${
                    isOpen
                      ? "bg-[#0b132b] border-blue-600/70 shadow-lg"
                      : "bg-[#090f20] border-slate-800/90 hover:border-slate-700"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-sm sm:text-base font-bold text-white">
                        {faq.question}
                      </span>
                      {faq.badge && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-blue-950 border border-blue-800/80 text-blue-300">
                          {faq.badge}
                        </span>
                      )}
                    </div>
                    <span
                      className={`w-7 h-7 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-xs font-bold text-blue-400 transition-transform shrink-0 ${
                        isOpen ? "rotate-180 bg-blue-950 border-blue-700" : ""
                      }`}
                    >
                      ▼
                    </span>
                  </button>

                  {isOpen && (
                    <div className="px-4 sm:px-5 pb-5 pt-1 text-xs sm:text-sm text-gray-300 leading-relaxed border-t border-slate-800/60">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-900 bg-[#040711] py-8 px-4 text-center text-xs text-gray-500 space-y-2">
        <p className="font-bold text-gray-400">
          Digimart International Private Limited • Automated Zoom &amp; Recording Control Panel
        </p>
        <p>
          100 Participants Zoom Pro • Automatic Cloud Recordings • 24/7 WhatsApp Support:{" "}
          <a
            href="https://wa.me/94778538626"
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-400 hover:underline font-mono"
          >
            077 853 8626
          </a>
        </p>
      </footer>

      {/* =================================================================== */}
      {/* REGISTRATION / INSTANT ACTIVATION MODAL (MANDATORY PROFILE PICTURE) */}
      {/* =================================================================== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#0b132b] border border-slate-800 w-full max-w-lg rounded-3xl p-6 sm:p-7 space-y-5 shadow-2xl relative my-8">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-gray-400 hover:text-white text-xs cursor-pointer"
            >
              ✕
            </button>

            {createdCredentials ? (
              <div className="space-y-5 text-center py-2">
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-500/50 text-emerald-400 flex items-center justify-center text-3xl mx-auto">
                  🎉
                </div>
                <div>
                  <h3 className="text-xl font-black text-white">
                    ඔබගේ ගිණුම සාර්ථකව සැකසුණි!
                  </h3>
                  <p className="text-xs text-gray-400 mt-1">
                    පහත Login විස්තර සුරක්ෂිතව තබාගෙන දැන්ම Control Panel එකට පිවිසෙන්න.
                  </p>
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-left font-mono text-xs space-y-2.5">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Teacher ID:</span>
                    <span className="text-amber-400 font-bold">{createdCredentials.teacher_id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Username:</span>
                    <span className="text-blue-400 font-bold">{createdCredentials.username}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Password:</span>
                    <span className="text-emerald-400 font-bold">{createdCredentials.password}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Valid Until:</span>
                    <span className="text-purple-400 font-bold">{createdCredentials.expiry_date}</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={() => {
                      const text = `Digimart Control Panel Login\nTeacher ID: ${createdCredentials.teacher_id}\nUsername: ${createdCredentials.username}\nPassword: ${createdCredentials.password}\nURL: https://lms.epanthiya.com/login`;
                      navigator.clipboard.writeText(text);
                      alert("✅ Login Details Copied!");
                    }}
                    className="flex-1 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs cursor-pointer"
                  >
                    📋 Copy Details
                  </button>
                  <Link
                    href="/dashboard"
                    className="flex-1 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-emerald-500 text-white font-black text-xs text-center shadow-lg"
                  >
                    🚀 Go to Dashboard →
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <div>
                  <span className="text-[11px] font-mono font-bold text-emerald-400 uppercase">
                    {modalMode === "paid"
                      ? `INSTANT ACTIVATION • ${selectedPackage} DAYS (100 PARTICIPANTS)`
                      : "FREE PREVIEW ACCOUNT"}
                  </span>
                  <h3 className="text-lg sm:text-xl font-black text-white mt-0.5">
                    {modalMode === "paid"
                      ? "ගිණුම සාදා දැන්ම Active කරගන්න"
                      : "නොමිලේ ගිණුමක් සාදා Dashboard එක බලන්න"}
                  </h3>
                </div>

                {formError && (
                  <div className="p-3 rounded-xl bg-rose-950/90 border border-rose-700 text-rose-200 text-xs font-medium">
                    {formError}
                  </div>
                )}

                <form onSubmit={handleRegistrationSubmit} className="space-y-4">
                  {/* Package Selector in Paid Mode */}
                  {modalMode === "paid" && (
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setSelectedPackage(15)}
                        className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                          selectedPackage === 15
                            ? "bg-blue-950/80 border-blue-500 text-white"
                            : "bg-slate-950 border-slate-800 text-gray-400"
                        }`}
                      >
                        <span className="text-xs font-black block text-blue-400">15 Days</span>
                        <span className="text-sm font-black">LKR 700</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedPackage(30)}
                        className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                          selectedPackage === 30
                            ? "bg-emerald-950/80 border-emerald-500 text-white"
                            : "bg-slate-950 border-slate-800 text-gray-400"
                        }`}
                      >
                        <span className="text-xs font-black block text-emerald-400">30 Days</span>
                        <span className="text-sm font-black">LKR 1,400</span>
                      </button>
                    </div>
                  )}

                  {/* Teacher Name */}
                  <div>
                    <label className="block text-xs font-bold text-gray-300 mb-1">
                      ගුරුවරයාගේ නම (Teacher Name) <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={teacherName}
                      onChange={(e) => setTeacherName(e.target.value)}
                      placeholder="උදා: Nuwan Sameera"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-blue-500 text-xs text-white focus:outline-none"
                    />
                  </div>

                  {/* WhatsApp Number */}
                  <div>
                    <label className="block text-xs font-bold text-gray-300 mb-1">
                      WhatsApp දුරකථන අංකය <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      value={whatsappNumber}
                      onChange={(e) => setWhatsappNumber(e.target.value)}
                      placeholder="උදා: 0771234567"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-emerald-500 text-xs font-mono text-emerald-300 focus:outline-none"
                    />
                  </div>

                  {/* 🎯 MANDATORY PROFILE PICTURE */}
                  <div className="bg-slate-950/90 border border-amber-700/50 rounded-2xl p-3.5 space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-amber-300">
                        Profile Picture <span className="text-rose-400">* (අනිවාර්යයි)</span>
                      </label>
                      <span className="text-[10px] font-mono bg-rose-950 text-rose-300 border border-rose-800 px-2 py-0.5 rounded">
                        REQUIRED
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-400">
                      Zoom පන්තිය ආරම්භ වන විට Host Profile එක සැකසීමට ඔබගේ ඡායාරූපයක් Upload කිරීම අනිවාර්ය වේ.
                    </p>
                    <div className="flex items-center gap-3 pt-1">
                      <input
                        type="file"
                        accept="image/*"
                        required
                        onChange={handleProfileChange}
                        className="block w-full text-xs text-gray-400 file:mr-3 file:py-2 file:px-3.5 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-blue-950 file:text-blue-300 hover:file:bg-blue-900 cursor-pointer"
                      />
                      {profilePreview && (
                        <img
                          src={profilePreview}
                          alt="Profile Preview"
                          className="w-12 h-12 rounded-xl object-cover border border-emerald-500 shrink-0"
                        />
                      )}
                    </div>
                  </div>

                  {/* Bank Details & Slip Upload (Paid Mode) */}
                  {modalMode === "paid" && (
                    <div className="space-y-3">
                      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3.5 text-xs space-y-1 font-mono">
                        <p className="text-blue-300 font-bold">🏛️ Bank Transfer Details:</p>
                        <p className="text-gray-300">Bank: Sampath Bank (Rambukkana)</p>
                        <p className="text-gray-300">Name: S.D.Nuwan Sameera Deshapriya</p>
                        <p className="text-emerald-400 font-bold">Acc No: 1188 5747 0946</p>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-300 mb-1">
                          Bank Slip Upload (Image / PDF) <span className="text-rose-400">*</span>
                        </label>
                        <input
                          type="file"
                          accept="image/*,.pdf"
                          required
                          onChange={(e) => setSlipFile(e.target.files?.[0] || null)}
                          className="block w-full text-xs text-gray-400 file:mr-3 file:py-2 file:px-3.5 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-emerald-950 file:text-emerald-300 hover:file:bg-emerald-900 cursor-pointer"
                        />
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-emerald-500 hover:from-blue-500 hover:to-emerald-400 disabled:from-slate-800 disabled:to-slate-800 disabled:text-gray-500 text-white font-black text-xs sm:text-sm shadow-xl transition cursor-pointer"
                  >
                    {isSubmitting
                      ? "⏳ ගිණුම සකසමින් පවතී..."
                      : modalMode === "paid"
                      ? "🚀 Slip Upload කර Account එක Active කරන්න"
                      : "✨ නොමිලේ ගිණුම සාදන්න"}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
