"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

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
      "ඔබ පන්තිය පවත්වන විට Cloud Recording ස්වයංක්‍රීයව සක්‍රීය වේ. පන්තිය අවසන් වී පැය 12ක් ඇතුළත Recording Link එක ඔබගේ Control Panel Dashboard එකට ස්වයංක්‍රීයවම ලැබෙන අතර, එතැනින් එක Click එකෙන් Copy කර WhatsApp හරහා සිසුන්ට යැවිය හැක.",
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
      "ඔව්! මුදල් තැන්පත් කර Bank Slip (JPG/PNG හෝ PDF) Upload කළ සැණින් ඔබගේ ගිණුම ස්වයංක්‍රීයව Active වන අතර ඒ මොහොතේම පන්ති Schedule කර ආරම්භ කළ හැක.",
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
    badge: "Instant Activation",
  },
  {
    step: "02",
    title: "10-Second Class Scheduling",
    sinhalaTitle: "තත්පර 10න් Zoom Class එක හදන්න",
    desc: "Control Panel එකට Log වී පන්තියේ නම, දිනය සහ වේලාව ලබා දුන් සැණින් 100 Participants Zoom Pro Link එක ස්වයංක්‍රීයව සෑදේ.",
    icon: "⚡",
    badge: "Auto Zoom Link",
  },
  {
    step: "03",
    title: "1-Click Share & Live Teaching",
    sinhalaTitle: "සිසුන්ට Link එක යවා පන්තිය අරඹන්න",
    desc: "සෑදුණු Student Invite Link එක එක Click එකෙන් Copy කර WhatsApp Group වලට දමා, 'Start Class' ඔබා Zoom App එකෙන් පන්තිය පවත්වන්න.",
    icon: "🚀",
    badge: "100 Participants",
  },
  {
    step: "04",
    title: "Auto Cloud Recording Delivery",
    sinhalaTitle: "Recording Link එක ඉබේම Dashboard එකට",
    desc: "පන්තිය අවසන් වූ පසු Cloud Recording Link එක ස්වයංක්‍රීයවම ඔබගේ Dashboard එකට එකතු වේ. නැවත Upload කිරීමට කාලය වැය නොවේ.",
    icon: "🎬",
    badge: "Zero Manual Work",
  },
];

const FEATURE_DETAILS = [
  {
    icon: "🚀",
    title: "100 Participants Zoom Pro",
    shortDesc:
      "මිනිත්තු 40 Limit නැතුව පැය ගණනක් වුවද සිසුන් 100ක් දක්වා බාධාවකින් තොරව පන්ති පවත්වන්න.",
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
    shortDesc:
      "පන්තිය අවසන් වූ පසු Recording Link එක ස්වයංක්‍රීයවම Dashboard එකට ලැබේ — 1-Click Copy කර ළමයින්ට යවන්න.",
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
    shortDesc:
      "දිනය, වේලාව සහ පන්තියේ නම දී තත්පර 10න් Zoom Link එක හදාගන්න.",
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
    shortDesc:
      "Bank Slip එක Upload කළ සැණින් ඔබේ Account එක ස්වයංක්‍රීයව Active වී පන්ති ආරම්භ කළ හැක.",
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

export default function TeacherWelcomePage() {
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"paid" | "free">("paid");

  // Form States
  const [teacherName, setTeacherName] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [planDays, setPlanDays] = useState<15 | 30>(30);
  const [profileFile, setProfileFile] = useState<File | null>(null);
  const [profilePreview, setProfilePreview] = useState("");
  const [slipFile, setSlipFile] = useState<File | null>(null);

  // Submission & Credentials States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [copiedAcc, setCopiedAcc] = useState(false);
  const [copiedCreds, setCopiedCreds] = useState(false);
  const [hasSavedCredentials, setHasSavedCredentials] = useState(false);
  const [createdAccount, setCreatedAccount] = useState<{
    teacher_id: string;
    teacher_name: string;
    username: string;
    password: string;
    whatsapp_number?: string;
    mode: string;
    expiry_date: string;
  } | null>(null);

  // Interactive UI Showcase States
  const [selectedFeatureTab, setSelectedFeatureTab] = useState<0 | 1 | 2 | 3>(0);
  const [activeWorkflowIdx, setActiveWorkflowIdx] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Auto-advance animated workflow demo
  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = setInterval(() => {
      setActiveWorkflowIdx((prev) => (prev + 1) % WORKFLOW_STEPS.length);
    }, 3600);
    return () => clearInterval(timer);
  }, [isAutoPlaying]);

  const openRegistrationModal = (mode: "paid" | "free") => {
    setModalMode(mode);
    setErrorMsg("");
    setCreatedAccount(null);
    setHasSavedCredentials(false);
    setCopiedCreds(false);
    setIsModalOpen(true);
  };

  const handleCopyAccountNo = () => {
    navigator.clipboard.writeText("118857470946");
    setCopiedAcc(true);
    setTimeout(() => setCopiedAcc(false), 2000);
  };

  // 🎯 Full Welcome & Login Guide Message Builder
  const buildFullWelcomeMessage = (acc: {
    teacher_id: string;
    teacher_name: string;
    username: string;
    password: string;
  }) => {
    return `🎉 ඔබගේ Digimart Control Panel ගිණුම සාර්ථකව සක්‍රීය කරන ලදී! 🚀✨

ගුරුතුමනි / ගුරුතුමියනි (${acc.teacher_name}),

ඔබගේ Zoom Profile එක සහ Control Panel එක සාර්ථකව Setup කර ඇත. දැන් ඔබට පහත Login Details භාවිත කර System එකට Log වී ඉතා පහසුවෙන් ඔබගේ Zoom Classes Schedule කරගත හැක.

---

🌐 Login Web Portal: https://lms.epanthiya.com/login

🆔 Teacher ID: ${acc.teacher_id}

👤 Username : ${acc.username}

🔑 Password: ${acc.password}
---

🎥 Control Panel එක භාවිතා කරන ආකාරය (Demo Video):
System එකට Log වී Class Schedule කරන ආකාරය සහ Features භාවිත කරන ආකාරය නරඹන්න:
👉 https://youtu.be/4vaWvjBITII

📌 පහසුවෙන් භාවිතා කරන ආකාරය:
1️⃣ ඉහත Login Link එක ක්ලික් කර Portal එකට යන්න.
2️⃣ ඔබගේ Username සහ Password යොදා Sign In වන්න.
3️⃣ "Schedule Class" වෙත ගොස් තත්පර කිහිපයකින් ඔබගේ Class එක සාදාගන්න!

💡 Special Note: පන්තිය නිමවී පැය 12ක් ඇතුළත එහි Video Recording Link එක ස්වයංක්‍රීයවම ඔබගේ Dashboard එකට ලැබෙන අතර, එතැනින් එක Click එකෙන් Copy කර ළමයින්ට Share කළ හැක.

ලොග් වීමේදී හෝ භාවිතා කිරීමේදී යම් ගැටලුවක් ආවොත් ඕනෑම වෙලාවක අපව සම්බන්ධ කරගන්න! 💬🤝

*අධ්‍යාපනික ක්ෂේත්‍රයේ විශ්වාසනීයම ස්වයංක්‍රීයකරණ සහකරු - Digimart Automation Solutions* 🌐`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!teacherName.trim() || !whatsappNumber.trim()) {
      setErrorMsg("කරුණාකර ඔබගේ නම සහ WhatsApp අංකය ඇතුළත් කරන්න.");
      return;
    }

    // 🎯 MANDATORY PROFILE PICTURE VALIDATION
    if (!profileFile) {
      setErrorMsg(
        "කරුණාකර ඔබගේ Profile Picture එකක් Upload කරන්න (Zoom පන්තිය ආරම්භ වීමට මෙය අනිවාර්ය වේ)."
      );
      return;
    }

    if (modalMode === "paid" && !slipFile) {
      setErrorMsg("කරුණාකර Payment Slip එක (JPG/PNG හෝ PDF) Upload කරන්න.");
      return;
    }

    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("mode", modalMode);
      formData.append("teacher_name", teacherName.trim());
      formData.append("whatsapp_number", whatsappNumber.trim());
      formData.append("plan_days", String(planDays));
      if (profileFile) formData.append("profile_file", profileFile);
      if (slipFile) formData.append("slip_file", slipFile);

      const res = await fetch("/api/register-teacher", {
        method: "POST",
        body: formData,
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        setErrorMsg(data.error || `ගිණුම සැකසීමේදී දෝෂයක් සිදුවිය (Status: ${res.status}).`);
        return;
      }

      setCreatedAccount({
        ...data.credentials,
        whatsapp_number: whatsappNumber.trim(),
      });
      setHasSavedCredentials(false);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "කරුණාකර නැවත උත්සාහ කරන්න.";
      setErrorMsg(`සම්බන්ධතා දෝෂයකි: ${message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDirectDashboardLogin = () => {
    if (!createdAccount) return;
    if (!hasSavedCredentials) {
      const confirmSkip = confirm(
        "⚠️ අවවාදයයි!\n\nඔබ තවමත් ඔබගේ Username සහ Password Copy කරගෙන හෝ Save කරගෙන නොමැත.\n\nDashboard එකට ගිය පසු Log Out වුවහොත් හෝ වෙනත් Device එකකින් Log වීමට ගියහොත් මෙම Password එක නැවත බලාගත නොහැක!\n\nපළමුව 'Copy Full Message' ක්ලික් කර Save කරගන්න. එසේ නොමැතිව දැන්ම Dashboard එකට යාමට අවශ්‍යද?"
      );
      if (!confirmSkip) return;
    }
    localStorage.setItem("teacher_id", createdAccount.teacher_id);
    localStorage.setItem("teacher_name", createdAccount.teacher_name);
    localStorage.setItem("teacher_username", createdAccount.username);
    router.push("/dashboard");
  };

  const handleCopyCredentials = () => {
    if (!createdAccount) return;
    const text = buildFullWelcomeMessage(createdAccount);
    navigator.clipboard.writeText(text);
    setCopiedCreds(true);
    setHasSavedCredentials(true);
    setTimeout(() => setCopiedCreds(false), 3000);
  };

  const handleSaveToOwnWhatsApp = () => {
    if (!createdAccount) return;
    const text = buildFullWelcomeMessage(createdAccount);
    const digits = (createdAccount.whatsapp_number || whatsappNumber).replace(/\D/g, "");
    const formattedPhone =
      digits.startsWith("0") && digits.length === 10
        ? "94" + digits.slice(1)
        : digits.length === 9 && digits.startsWith("7")
        ? "94" + digits
        : digits;

    setHasSavedCredentials(true);
    const waUrl = formattedPhone
      ? `https://wa.me/${formattedPhone}?text=${encodeURIComponent(text)}`
      : `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="min-h-screen bg-[#070b19] text-white font-sans selection:bg-blue-600/30 overflow-x-hidden">
      {/* NAVBAR */}
      <nav className="border-b border-slate-900 bg-[#070b19]/90 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center font-black text-lg shadow-lg shadow-blue-600/30">
              D
            </div>
            <div>
              <span className="font-black text-base sm:text-lg tracking-tight text-white">
                Digimart <span className="text-blue-400">Control Panel</span>
              </span>
              <span className="block text-[10px] text-gray-400 -mt-1">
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
            <button
              onClick={() => router.push("/login")}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-bold text-gray-300 transition cursor-pointer"
            >
              🔑 Teacher Login
            </button>
            <button
              onClick={() => openRegistrationModal("paid")}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-xs font-black text-white shadow-lg shadow-blue-600/25 transition cursor-pointer"
            >
              🚀 Get Started
            </button>
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="max-w-6xl mx-auto px-4 pt-12 pb-16 text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-950/80 border border-blue-800/70 text-blue-300 text-xs font-bold">
          <span>⚡</span>
          <span>ලංකාවේ ගුරුභවතුන් සඳහාම නිර්මාණය කළ ස්වයංක්‍රීය Zoom Control Panel එක</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black leading-tight max-w-4xl mx-auto text-transparent bg-clip-text bg-gradient-to-r from-white via-blue-100 to-blue-400">
          වෙනම Zoom Pro Account ගන්න ඕනේ නෑ — තත්පර 10න් ඔබේම Control Panel එකෙන් Classes පටන් ගන්න!
        </h1>

        <p className="text-sm sm:text-base text-gray-400 max-w-2xl mx-auto leading-relaxed">
          <strong className="text-white">100 Participants Zoom Pro</strong> පහසුකම, ස්වයංක්‍රීය Cloud Recording Links, සහ ඔබේ නමින්ම පන්ති පැවැත්වීමේ හැකියාව එකම Dashboard එකකින්.
        </p>

        {/* DUAL CTA BUTTONS */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
          <button
            onClick={() => openRegistrationModal("paid")}
            className="w-full sm:w-auto px-7 py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-500 hover:to-emerald-500 text-white font-black text-sm shadow-2xl shadow-blue-600/30 transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <span>💳</span>
            <span>දැන්ම Account එක සාදා Active කරගන්න</span>
          </button>

          <button
            onClick={() => openRegistrationModal("free")}
            className="w-full sm:w-auto px-6 py-4 rounded-2xl bg-purple-950/60 hover:bg-purple-900/70 border border-purple-700/70 text-purple-200 font-bold text-sm transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <span>👀</span>
            <span>නොමිලේ ගිණුමක් සාදා Dashboard එක බලන්න</span>
          </button>
        </div>

        {/* QUICK TRUST PILLS */}
        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-7 pt-2 text-xs text-gray-400 font-medium">
          <span>✅ 100 Participants Zoom Pro</span>
          <span>✅ No 40-Min Time Limit</span>
          <span>✅ Auto Cloud Recordings</span>
          <span>✅ Instant Slip Activation</span>
        </div>
      </section>

      {/* DEMO VIDEO SECTION */}
      <section className="max-w-4xl mx-auto px-4 pb-16">
        <div className="bg-[#0b132b] border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-2xl space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm sm:text-base font-black text-blue-300 flex items-center gap-2">
              <span>🎥</span> Control Panel එක වැඩ කරන ආකාරය (1 Min Demo)
            </h2>
            <span className="text-[11px] text-gray-400 font-mono">YouTube Tutorial</span>
          </div>
          <div className="aspect-video w-full rounded-2xl overflow-hidden border border-slate-800 bg-slate-950">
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

      {/* INTERACTIVE FEATURES GRID + EXPANDED FEATURE GUIDE */}
      <section className="max-w-6xl mx-auto px-4 pb-20 space-y-6">
        <div className="text-center space-y-1.5">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-blue-400">
            POWERFUL FEATURES FOR TEACHERS
          </span>
          <h2 className="text-2xl font-black text-white">ඔබගේ ඉගැන්වීම පහසු කරන විශේෂාංග</h2>
          <p className="text-xs text-gray-400">
            පහත Card එකක් මත Click කර එම පහසුකම වැඩ කරන ආකාරය සවිස්තරාත්මකව බලන්න
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURE_DETAILS.map((feat, i) => {
            const isSelected = selectedFeatureTab === i;
            return (
              <button
                key={i}
                type="button"
                onClick={() => setSelectedFeatureTab(i as 0 | 1 | 2 | 3)}
                className={`text-left p-5 rounded-3xl border space-y-2.5 shadow-xl transition-all cursor-pointer relative ${
                  isSelected
                    ? "bg-gradient-to-b from-blue-950/90 to-[#0b132b] border-blue-500 -translate-y-1"
                    : "bg-[#0b132b]/90 border-slate-800/90 hover:border-slate-700"
                }`}
              >
                {isSelected && (
                  <span className="absolute top-3.5 right-3.5 text-[9px] font-mono font-black bg-blue-500 text-slate-950 px-2 py-0.5 rounded-full">
                    ACTIVE
                  </span>
                )}
                <span className="text-2xl block">{feat.icon}</span>
                <h3 className="text-sm font-black text-white">{feat.title}</h3>
                <p className="text-xs text-gray-400 leading-relaxed">{feat.shortDesc}</p>
              </button>
            );
          })}
        </div>

        {/* EXPANDED FEATURE DETAIL BOX */}
        <div className="bg-gradient-to-br from-[#0b132b] via-[#091024] to-[#0d1936] border border-blue-800/50 rounded-3xl p-6 sm:p-8 shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-3.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-950 border border-blue-700/70 text-blue-300 font-mono text-[11px] font-bold">
                <span>{FEATURE_DETAILS[selectedFeatureTab].icon}</span>
                <span>{FEATURE_DETAILS[selectedFeatureTab].previewBadge}</span>
              </div>

              <h3 className="text-xl font-black text-white">
                {FEATURE_DETAILS[selectedFeatureTab].title} — ක්‍රියාත්මක වන ආකාරය
              </h3>

              <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                {FEATURE_DETAILS[selectedFeatureTab].description}
              </p>

              <ul className="space-y-2 pt-1">
                {FEATURE_DETAILS[selectedFeatureTab].highlights.map((point, pIdx) => (
                  <li key={pIdx} className="flex items-start gap-2.5 text-xs text-slate-200">
                    <span className="text-emerald-400 font-black">✓</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* MINI GRAPHICAL PREVIEW */}
            <div className="lg:col-span-5">
              <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-5 space-y-3.5 shadow-inner">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  </div>
                  <span className="text-[10px] font-mono text-gray-400">lms.epanthiya.com</span>
                </div>

                {selectedFeatureTab === 0 && (
                  <div className="space-y-2.5 font-mono text-xs">
                    <div className="p-3 rounded-xl bg-blue-950/50 border border-blue-800/60 flex items-center justify-between">
                      <span className="text-blue-300 font-bold">Zoom License</span>
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">
                        100 Participants Pro
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5 text-[11px]">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Time Limit:</span>
                        <span className="text-emerald-400 font-bold">Unlimited (No 40m Cut)</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Host Profile:</span>
                        <span className="text-white font-bold">Your Name &amp; Photo</span>
                      </div>
                      <div className="flex justify-between">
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
                      <p className="font-bold text-white">2026 A/L Theory Class</p>
                      <p className="text-[11px] text-gray-400 font-mono">Duration: 02h 15m • HD Cloud</p>
                    </div>
                    <div className="w-full py-2.5 rounded-xl bg-blue-600 text-center font-bold text-white text-xs">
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
                      <span className="text-gray-400">Schedule:</span>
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
                      <span className="text-amber-300 font-bold">📄 Payment_Slip.jpg</span>
                      <span className="text-[10px] font-mono bg-emerald-500 text-slate-950 font-black px-2 py-0.5 rounded">
                        INSTANT ACTIVE
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-emerald-950/50 border border-emerald-700/60 text-center space-y-1">
                      <p className="font-black text-emerald-300">✅ Account Status: ACTIVE</p>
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

      {/* ANIMATED VISUAL WORKFLOW (HOW IT WORKS STEP-BY-STEP) */}
      <section id="how-it-works" className="max-w-6xl mx-auto px-4 pb-20 space-y-6">
        <div className="text-center space-y-1.5">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-400">
            LIVE AUTOMATION WORKFLOW
          </span>
          <h2 className="text-2xl font-black text-white">
            පද්ධතිය ස්වයංක්‍රීයව වැඩ කරන ආකාරය (Step-by-Step)
          </h2>
          <p className="text-xs text-gray-400">
            Account එක සෑදීමේ සිට සිසුන්ට Recording Link එක ලැබෙන තෙක් සියල්ල සිදුවන ආකාරය
          </p>
        </div>

        <div className="bg-[#0b132b] border border-slate-800 rounded-3xl p-5 sm:p-7 shadow-2xl space-y-6">
          {/* Step Pills */}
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
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-emerald-400 animate-pulse" />
                  )}
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-mono font-black text-blue-400">
                      STEP {item.step}
                    </span>
                    <span className="text-base">{item.icon}</span>
                  </div>
                  <p className="text-xs font-black text-white line-clamp-1">{item.sinhalaTitle}</p>
                  <span className="inline-block mt-2 text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-gray-300">
                    {item.badge}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Animated Stage */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-6 space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/70 border border-emerald-700/60 text-emerald-300 text-[11px] font-mono font-bold">
                <span>STEP {WORKFLOW_STEPS[activeWorkflowIdx].step}</span>
                <span>•</span>
                <span>{WORKFLOW_STEPS[activeWorkflowIdx].title}</span>
              </div>

              <h3 className="text-lg sm:text-xl font-black text-white">
                {WORKFLOW_STEPS[activeWorkflowIdx].sinhalaTitle}
              </h3>

              <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                {WORKFLOW_STEPS[activeWorkflowIdx].desc}
              </p>

              <div className="pt-2 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAutoPlaying(!isAutoPlaying)}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-gray-300 cursor-pointer"
                >
                  {isAutoPlaying ? "⏸️ Pause Animation" : "▶️ Auto-Play Steps"}
                </button>
                <button
                  type="button"
                  onClick={() => openRegistrationModal("paid")}
                  className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white cursor-pointer"
                >
                  දැන්ම ආරම්භ කරන්න ➔
                </button>
              </div>
            </div>

            {/* Animated Visual Card */}
            <div className="lg:col-span-6">
              <div className="bg-gradient-to-br from-[#0d1633] to-[#080d1e] border border-blue-900/60 rounded-2xl p-5 min-h-[200px] flex flex-col justify-center">
                {activeWorkflowIdx === 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 bg-slate-900/90 p-3 rounded-xl border border-slate-800">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-emerald-400 flex items-center justify-center font-black text-slate-950">
                        👤
                      </div>
                      <div className="flex-1">
                        <div className="text-xs font-bold text-white">Teacher Profile + Photo Uploaded</div>
                        <div className="text-[11px] text-emerald-400 font-mono">✓ Host Identity Ready</div>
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
                  <div className="space-y-2.5 font-mono text-xs">
                    <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 flex justify-between items-center">
                      <span className="text-gray-400">1. Class Name:</span>
                      <span className="text-white font-bold">2026 Theory Class</span>
                    </div>
                    <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 flex justify-between items-center">
                      <span className="text-gray-400">2. Schedule Time:</span>
                      <span className="text-blue-400 font-bold">08:00 PM (100p Pro)</span>
                    </div>
                    <div className="bg-blue-950/70 p-2.5 rounded-xl border border-blue-600/60 text-center text-blue-200 font-bold">
                      ✨ Zoom Meeting Link Generated in 10 Seconds!
                    </div>
                  </div>
                )}

                {activeWorkflowIdx === 2 && (
                  <div className="space-y-3 text-xs">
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
                  <div className="space-y-3 text-xs">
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

      {/* PRICING PLANS (UPDATED TO 100 PARTICIPANTS) */}
      <section id="packages" className="max-w-4xl mx-auto px-4 pb-20">
        <div className="text-center mb-8 space-y-2">
          <h2 className="text-2xl font-black text-white">සරල සහ පහසු පැකේජ (Packages)</h2>
          <p className="text-xs text-gray-400">ඔබට ගැලපෙන පැකේජය තෝරා දැන්ම ආරම්භ කරන්න</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 15 DAYS PLAN */}
          <div className="bg-[#0b132b] border border-slate-800 rounded-3xl p-6 space-y-5 shadow-xl">
            <div>
              <span className="text-xs font-bold text-blue-400 uppercase">Starter Package</span>
              <h3 className="text-3xl font-black text-white mt-1">
                LKR 700 <span className="text-xs font-normal text-gray-400">/ 15 Days</span>
              </h3>
            </div>
            <ul className="space-y-2 text-xs text-gray-300">
              <li>✅ 100 Participants Zoom Pro Access</li>
              <li>✅ Unlimited Classes for 15 Days</li>
              <li>✅ Automatic Cloud Recordings</li>
              <li>✅ 24/7 Technical Support</li>
            </ul>
            <button
              onClick={() => {
                setPlanDays(15);
                openRegistrationModal("paid");
              }}
              className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition cursor-pointer"
            >
              15 Days පැකේජය තෝරන්න ➔
            </button>
          </div>

          {/* 30 DAYS PLAN */}
          <div className="bg-gradient-to-b from-blue-950/60 to-[#0b132b] border-2 border-blue-500/60 rounded-3xl p-6 space-y-5 shadow-2xl relative">
            <span className="absolute top-4 right-4 bg-emerald-500 text-slate-950 font-black text-[10px] px-2.5 py-1 rounded-full">
              MOST POPULAR
            </span>
            <div>
              <span className="text-xs font-bold text-emerald-400 uppercase">Monthly Pro Package</span>
              <h3 className="text-3xl font-black text-white mt-1">
                LKR 1,400 <span className="text-xs font-normal text-gray-400">/ 30 Days</span>
              </h3>
            </div>
            <ul className="space-y-2 text-xs text-gray-300">
              <li>✅ 100 Participants Zoom Pro Access</li>
              <li>✅ Unlimited Classes for 30 Days</li>
              <li>✅ Automatic Cloud Recordings</li>
              <li>✅ Priority Support &amp; Instant Setup</li>
            </ul>
            <button
              onClick={() => {
                setPlanDays(30);
                openRegistrationModal("paid");
              }}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-500 hover:to-emerald-500 text-white font-black text-xs shadow-lg transition cursor-pointer"
            >
              30 Days පැකේජය තෝරන්න ➔
            </button>
          </div>
        </div>
      </section>

      {/* Q & A (FREQUENTLY ASKED QUESTIONS) SECTION */}
      <section id="faq" className="max-w-4xl mx-auto px-4 pb-24 space-y-6">
        <div className="text-center space-y-1.5">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-purple-400">
            QUESTIONS &amp; ANSWERS (Q &amp; A)
          </span>
          <h2 className="text-2xl font-black text-white">නිතර අසන ප්‍රශ්න සහ පිළිතුරු</h2>
          <p className="text-xs text-gray-400">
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
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="text-xs sm:text-sm font-bold text-white">{faq.question}</span>
                    {faq.badge && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-blue-950 border border-blue-800/80 text-blue-300">
                        {faq.badge}
                      </span>
                    )}
                  </div>
                  <span
                    className={`w-7 h-7 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-[11px] font-bold text-blue-400 transition-transform shrink-0 ${
                      isOpen ? "rotate-180 bg-blue-950 border-blue-700" : ""
                    }`}
                  >
                    ▼
                  </span>
                </button>

                {isOpen && (
                  <div className="px-4 sm:px-5 pb-4 pt-2 text-xs text-gray-300 leading-relaxed border-t border-slate-800/60">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* REGISTRATION / ONBOARDING MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-[#0b132b] border border-slate-800 w-full max-w-xl rounded-3xl p-5 sm:p-6 space-y-4 shadow-2xl relative my-auto">
            {!createdAccount && (
              <button
                onClick={() => setIsModalOpen(false)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-900 hover:bg-slate-800 border border-slate-800 text-gray-400 hover:text-white text-xs flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            )}

            {!createdAccount ? (
              <>
                {/* MODE SWITCHER TABS */}
                <div className="flex items-center gap-2 pr-8">
                  <button
                    type="button"
                    onClick={() => {
                      setModalMode("paid");
                      setErrorMsg("");
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                      modalMode === "paid"
                        ? "bg-blue-600 text-white shadow-md"
                        : "bg-slate-900 text-gray-400 hover:text-white"
                    }`}
                  >
                    💳 Instant Activation (Pay &amp; Start)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setModalMode("free");
                      setErrorMsg("");
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                      modalMode === "free"
                        ? "bg-purple-600 text-white shadow-md"
                        : "bg-slate-900 text-gray-400 hover:text-white"
                    }`}
                  >
                    👀 Free Preview Account
                  </button>
                </div>

                <div>
                  <h3 className="text-lg font-black text-white">
                    {modalMode === "paid"
                      ? "ඔබගේ Control Panel ගිණුම සාදා සක්‍රීය කරගන්න"
                      : "නොමිලේ ගිණුමක් සාදා Dashboard එක බලන්න"}
                  </h3>
                  <p className="text-[11px] text-gray-400 mt-0.5">
                    {modalMode === "paid"
                      ? "Bank Slip එක Upload කළ සැණින් ඔබට Login විස්තර ලැබී පන්ති ආරම්භ කළ හැක."
                      : "මුදල් ගෙවීමට පෙර Dashboard එක ඇතුළත පහසුකම් පරීක්ෂා කර බැලිය හැක."}
                  </p>
                </div>

                {errorMsg && (
                  <div className="p-3 rounded-xl bg-rose-950/90 border border-rose-700 text-rose-200 text-xs font-medium">
                    ⚠️ {errorMsg}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-gray-300 mb-1">
                        ඔබගේ නම (Teacher Name) *
                      </label>
                      <input
                        type="text"
                        required
                        value={teacherName}
                        onChange={(e) => setTeacherName(e.target.value)}
                        placeholder="උදා: Nuwan Sameera"
                        className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-gray-300 mb-1">
                        WhatsApp අංකය *
                      </label>
                      <input
                        type="tel"
                        required
                        value={whatsappNumber}
                        onChange={(e) => setWhatsappNumber(e.target.value)}
                        placeholder="07XXXXXXXX"
                        className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>

                  {/* 🎯 MANDATORY PROFILE PICTURE */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-[11px] font-bold text-amber-300">
                        Profile Picture (Zoom Host Profile සඳහා අනිවාර්යයි) *
                      </label>
                      <span className="text-[10px] font-mono bg-rose-950 text-rose-300 border border-rose-800 px-2 py-0.5 rounded">
                        REQUIRED
                      </span>
                    </div>
                    <div className="flex items-center gap-3 bg-slate-950 border border-amber-700/50 p-2 rounded-xl">
                      {profilePreview ? (
                        <img
                          src={profilePreview}
                          alt="Preview"
                          className="w-10 h-10 rounded-lg object-cover border border-emerald-500"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-slate-900 flex items-center justify-center text-sm">
                          👤
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        required
                        onChange={(e) => {
                          const f = e.target.files?.[0] || null;
                          setProfileFile(f);
                          if (f) {
                            setProfilePreview(URL.createObjectURL(f));
                            setErrorMsg("");
                          }
                        }}
                        className="text-xs text-gray-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-slate-800 file:text-blue-400 cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* PAID MODE EXTRA FIELDS */}
                  {modalMode === "paid" && (
                    <>
                      {/* PLAN SELECTOR */}
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => setPlanDays(15)}
                          className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                            planDays === 15
                              ? "bg-blue-950/70 border-blue-500"
                              : "bg-slate-950 border-slate-800 hover:border-slate-700"
                          }`}
                        >
                          <span className="text-[11px] text-gray-400 block">15 Days Plan (100p)</span>
                          <span className="text-sm font-black text-blue-400">LKR 700</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setPlanDays(30)}
                          className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                            planDays === 30
                              ? "bg-blue-950/70 border-blue-500"
                              : "bg-slate-950 border-slate-800 hover:border-slate-700"
                          }`}
                        >
                          <span className="text-[11px] text-gray-400 block">30 Days Plan (100p)</span>
                          <span className="text-sm font-black text-emerald-400">LKR 1,400</span>
                        </button>
                      </div>

                      {/* SAMPATH BANK DETAILS (RAMBUKKANA BRANCH) */}
                      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3.5 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black text-amber-400 flex items-center gap-1.5">
                            <span>🏛️</span> Sampath Bank Details
                          </span>
                          <button
                            type="button"
                            onClick={handleCopyAccountNo}
                            className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] font-bold text-gray-300 cursor-pointer"
                          >
                            {copiedAcc ? "✅ Copied!" : "📋 Copy Acc No"}
                          </button>
                        </div>
                        <p className="text-base font-mono font-black text-white tracking-wide">
                          1188 5747 0946
                        </p>
                        <p className="text-[11px] text-gray-400">
                          Name: <strong className="text-gray-200">S.D.Nuwan Sameera Deshapriya</strong> | Branch: <strong className="text-gray-200">Rambukkana Branch</strong>
                        </p>
                      </div>

                      {/* PAYMENT SLIP UPLOAD */}
                      <div>
                        <label className="block text-[11px] font-bold text-emerald-400 mb-1">
                          Payment Slip එක Upload කරන්න (Image / PDF) *
                        </label>
                        <div className="bg-slate-950 border border-emerald-800/60 p-2.5 rounded-xl">
                          <input
                            type="file"
                            accept="image/*,.pdf"
                            required
                            onChange={(e) => setSlipFile(e.target.files?.[0] || null)}
                            className="w-full text-xs text-gray-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-emerald-600 file:text-white cursor-pointer"
                          />
                        </div>
                      </div>
                    </>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`w-full py-3.5 rounded-2xl font-black text-xs text-white shadow-xl transition cursor-pointer disabled:opacity-50 ${
                      modalMode === "paid"
                        ? "bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-500 hover:to-emerald-500"
                        : "bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500"
                    }`}
                  >
                    {isSubmitting
                      ? "⏳ ගිණුම සකසමින් පවතී..."
                      : modalMode === "paid"
                      ? "✅ Slip Upload කර දැන්ම Active කරන්න"
                      : "👀 Free Preview ගිණුම සාදන්න"}
                  </button>
                </form>
              </>
            ) : (
              /* 🎯 HIGHLIGHTED CREDENTIALS & MANDATORY SAVE SCREEN */
              <div className="space-y-4 py-1">
                <div className="text-center space-y-1">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-950 border border-emerald-600 text-emerald-400 text-xl flex items-center justify-center mx-auto">
                    🎉
                  </div>
                  <h3 className="text-lg font-black text-emerald-400">
                    ඔබගේ ගිණුම සාර්ථකව සක්‍රීය කරන ලදී!
                  </h3>
                </div>

                {/* STRONG WARNING BANNER */}
                <div className="bg-amber-950/90 border-2 border-amber-500 rounded-2xl p-3.5 text-left space-y-1.5 shadow-lg">
                  <p className="text-xs font-black text-amber-300 flex items-center gap-1.5">
                    <span>⚠️</span> අනිවාර්යයෙන්ම කියවන්න — මේ විස්තර Save කරගන්න!
                  </p>
                  <p className="text-[11px] text-amber-100 leading-relaxed">
                    Dashboard එකට පිවිසීමෙන් පසු <strong>Log Out වුවහොත් හෝ වෙනත් Device එකකින් (Phone / Laptop) Log වීමට ගියහොත්</strong> පහත Username සහ Password අවශ්‍ය වේ. කරුණාකර පහත බොත්තම් මගින් මේ සම්පූර්ණ පණිවිඩය <strong>Copy කර හෝ ඔබගේ WhatsApp වෙත යවා Save කරගන්න!</strong>
                  </p>
                </div>

                {/* QUICK CREDENTIALS CARD */}
                <div className="bg-slate-950 border border-blue-800/70 rounded-2xl p-3.5 space-y-2 font-mono text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">🌐 Login Link:</span>
                    <span className="text-blue-300 font-bold">lms.epanthiya.com/login</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">🆔 Teacher ID:</span>
                    <span className="text-amber-400 font-bold">{createdAccount.teacher_id}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">👤 Username:</span>
                    <span className="text-blue-400 font-black text-sm">{createdAccount.username}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">🔑 Password:</span>
                    <span className="text-emerald-400 font-black text-sm">{createdAccount.password}</span>
                  </div>
                </div>

                {/* FULL MESSAGE PREVIEW BOX */}
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-bold text-gray-400">
                    📄 සම්පූර්ණ Login විස්තර සහ භාවිතා කරන ආකාරය (Full Welcome Message):
                  </label>
                  <textarea
                    readOnly
                    value={buildFullWelcomeMessage(createdAccount)}
                    rows={6}
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-[11px] font-mono text-gray-300 focus:outline-none resize-none leading-relaxed"
                  />
                </div>

                {/* SAVE ACTION BUTTONS */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleCopyCredentials}
                    className={`py-3 px-4 rounded-xl font-black text-xs transition cursor-pointer flex items-center justify-center gap-1.5 shadow-lg ${
                      copiedCreds
                        ? "bg-emerald-600 text-white"
                        : "bg-blue-600 hover:bg-blue-500 text-white animate-pulse"
                    }`}
                  >
                    <span>{copiedCreds ? "✅" : "📋"}</span>
                    <span>{copiedCreds ? "Copied! දැන් Save කරගන්න" : "Copy Full Message & Login"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveToOwnWhatsApp}
                    className="py-3 px-4 rounded-xl bg-emerald-950 hover:bg-emerald-900 border border-emerald-600 text-emerald-300 hover:text-white font-black text-xs transition cursor-pointer flex items-center justify-center gap-1.5 shadow-lg"
                  >
                    <span>💬</span>
                    <span>Send to My WhatsApp (Save)</span>
                  </button>
                </div>

                {/* STEP 2: ENTER DASHBOARD BUTTON */}
                <div className="pt-1 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={handleDirectDashboardLogin}
                    className={`w-full py-3.5 rounded-2xl font-black text-xs transition cursor-pointer flex items-center justify-center gap-2 ${
                      hasSavedCredentials
                        ? "bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-500 hover:to-emerald-500 text-white shadow-xl"
                        : "bg-slate-900 border border-slate-700 text-gray-400 hover:text-white"
                    }`}
                  >
                    <span>{hasSavedCredentials ? "✅" : "🔒"}</span>
                    <span>
                      {hasSavedCredentials
                        ? "🚀 විස්තර Save කළා — දැන් Dashboard එකට යන්න ➔"
                        : "පළමුව ඉහත විස්තර Copy / WhatsApp Save කරන්න (Dashboard යාමට ➔)"}
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
