"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";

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
    } catch (err: any) {
      setErrorMsg(`සම්බන්ධතා දෝෂයකි: ${err?.message || "කරුණාකර නැවත උත්සාහ කරන්න."}`);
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
    <div className="min-h-screen bg-[#070b19] text-white font-sans selection:bg-blue-600/30">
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
          300 Participants Zoom Pro පහසුකම, ස්වයංක්‍රීය Cloud Recording Links, සහ ඔබේ නමින්ම පන්ති පැවැත්වීමේ හැකියාව එකම Dashboard එකකින්.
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

      {/* FEATURES GRID */}
      <section className="max-w-6xl mx-auto px-4 pb-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: "🚀",
              title: "300 Participants Zoom Pro",
              desc: "මිනිත්තු 40 Limit නැතුව පැය ගණනක් වුවද සිසුන් 300ක් දක්වා බාධාවකින් තොරව පන්ති පවත්වන්න.",
            },
            {
              icon: "🎬",
              title: "Auto Cloud Recordings",
              desc: "පන්තිය අවසන් වූ පසු Recording Link එක ස්වයංක්‍රීයවම Dashboard එකට ලැබේ — 1-Click Copy කර ළමයින්ට යවන්න.",
            },
            {
              icon: "⚡",
              title: "10-Second Scheduling",
              desc: "දිනය, වේලාව සහ පන්තියේ නම දී තත්පර 10න් Zoom Link එක හදාගන්න.",
            },
            {
              icon: "🛡️",
              title: "Instant Slip Activation",
              desc: "Bank Slip එක Upload කළ සැණින් ඔබේ Account එක ස්වයංක්‍රීයව Active වී පන්ති ආරම්භ කළ හැක.",
            },
          ].map((feat, i) => (
            <div
              key={i}
              className="bg-[#0b132b]/90 border border-slate-800/90 p-5 rounded-3xl space-y-2.5 shadow-xl"
            >
              <span className="text-2xl block">{feat.icon}</span>
              <h3 className="text-sm font-black text-white">{feat.title}</h3>
              <p className="text-xs text-gray-400 leading-relaxed">{feat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* PRICING PLANS */}
      <section className="max-w-4xl mx-auto px-4 pb-20">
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
              <li>✅ 300 Participants Zoom Pro Access</li>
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
              <li>✅ 300 Participants Zoom Pro Access</li>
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

                  {/* OPTIONAL PROFILE PICTURE */}
                  <div>
                    <label className="block text-[11px] font-bold text-gray-300 mb-1">
                      Profile Picture (Optional - Dashboard එකේ පෙන්වීමට)
                    </label>
                    <div className="flex items-center gap-3 bg-slate-950 border border-slate-800 p-2 rounded-xl">
                      {profilePreview ? (
                        <img
                          src={profilePreview}
                          alt="Preview"
                          className="w-10 h-10 rounded-lg object-cover border border-slate-700"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-slate-900 flex items-center justify-center text-sm">
                          👤
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const f = e.target.files?.[0] || null;
                          setProfileFile(f);
                          if (f) setProfilePreview(URL.createObjectURL(f));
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
                          <span className="text-[11px] text-gray-400 block">15 Days Plan</span>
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
                          <span className="text-[11px] text-gray-400 block">30 Days Plan</span>
                          <span className="text-sm font-black text-emerald-400">LKR 1,400</span>
                        </button>
                      </div>

                      {/* UPDATED SAMPATH BANK DETAILS (RAMBUKKANA BRANCH) */}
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
