"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

interface CreatedCredentials {
  teacher_id: string;
  teacher_name: string;
  username: string;
  password: string;
  profile_pic: string;
  payment_status: string;
  whatsapp_number: string;
}

export default function WelcomeLandingPage() {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [mode, setMode] = useState<"PAID" | "PREVIEW">("PAID");
  const [selectedPkg, setSelectedPkg] = useState<"15_days" | "30_days">("30_days");

  const [teacherName, setTeacherName] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [profileFile, setProfileFile] = useState<File | null>(null);
  const [profilePreview, setProfilePreview] = useState<string>("");
  const [slipFile, setSlipFile] = useState<File | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [createdCreds, setCreatedCreds] = useState<CreatedCredentials | null>(null);
  const [copiedBank, setCopiedBank] = useState(false);
  const [copiedCreds, setCopiedCreds] = useState(false);

  const openOnboarding = (chosenMode: "PAID" | "PREVIEW", pkg: "15_days" | "30_days" = "30_days") => {
    setMode(chosenMode);
    setSelectedPkg(pkg);
    setErrorMsg("");
    setCreatedCreds(null);
    setModalOpen(true);
  };

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setProfileFile(file);
    if (file) {
      setProfilePreview(URL.createObjectURL(file));
    } else {
      setProfilePreview("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("teacher_name", teacherName);
      formData.append("whatsapp_number", whatsappNumber);
      formData.append("mode", mode);
      formData.append("package_type", selectedPkg);
      if (profileFile) formData.append("profile_pic", profileFile);
      if (mode === "PAID" && slipFile) formData.append("slip_file", slipFile);

      const res = await fetch("/api/register-teacher", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "ගිණුම සැකසීමට නොහැකි විය. නැවත උත්සාහ කරන්න.");
      } else {
        setCreatedCreds(data.credentials);
      }
    } catch {
      setErrorMsg("සේවාදායකය සමඟ සම්බන්ධ වීමේ දෝෂයකි. අන්තර්ජාල සම්බන්ධතාවය පරීක්ෂා කරන්න.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDirectEnterDashboard = () => {
    if (!createdCreds) return;
    localStorage.setItem("teacher_id", createdCreds.teacher_id);
    localStorage.setItem("teacher_name", createdCreds.teacher_name);
    if (createdCreds.profile_pic) {
      localStorage.setItem("teacher_pic", createdCreds.profile_pic);
    }
    if (createdCreds.payment_status === "PAID") {
      localStorage.setItem("digimart_slip_uploaded", "true");
    }
    router.push("/dashboard");
  };

  const copyCredentialsText = () => {
    if (!createdCreds) return;
    const text = `🎓 *DIGIMART ZOOM CONTROL PANEL - LOGIN DETAILS*\n\n🔗 *Login Link:* https://lms.epanthiya.com/login\n👤 *Username:* ${createdCreds.username}\n🔑 *Password:* ${createdCreds.password}\n🆔 *Teacher ID:* ${createdCreds.teacher_id}\n\n_(කරුණාකර මෙම විස්තර සුරක්ෂිතව තබාගන්න)_`;
    navigator.clipboard.writeText(text);
    setCopiedCreds(true);
    setTimeout(() => setCopiedCreds(false), 2500);
  };

  return (
    <div className="min-h-screen bg-[#050814] text-white font-sans selection:bg-blue-600/40 overflow-x-hidden">
      {/* ANIMATED BACKGROUND GLOWS */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-[500px] h-[500px] bg-blue-600/15 rounded-full blur-[130px] animate-pulse" />
        <div className="absolute top-1/3 -right-40 w-[450px] h-[450px] bg-indigo-600/15 rounded-full blur-[130px] animate-pulse" />
        <div className="absolute bottom-0 left-1/3 w-[400px] h-[400px] bg-emerald-600/10 rounded-full blur-[130px]" />
      </div>

      {/* NAVBAR */}
      <header className="relative z-20 border-b border-slate-900/80 bg-[#050814]/80 backdrop-blur-md sticky top-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center font-black text-base shadow-lg shadow-blue-600/30">
              D
            </div>
            <div>
              <span className="font-black tracking-tight text-base sm:text-lg text-white">DIGIMART</span>
              <span className="ml-1.5 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-blue-950 text-blue-400 border border-blue-800/50">
                Control Panel
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href="/login"
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-bold text-slate-300 transition"
            >
              Teacher Login ➔
            </a>
            <button
              onClick={() => openOnboarding("PAID", "30_days")}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-black text-white shadow-lg shadow-blue-600/25 transition cursor-pointer"
            >
              ⚡ දැන්ම ආරම්භ කරන්න
            </button>
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-16 md:pt-20 md:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* LEFT COPY */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-950/70 border border-blue-800/60 text-blue-300 text-xs font-bold shadow-inner">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>ශ්‍රී ලංකාවේ ගුරුවරුන් 560+ කට අධික පිරිසකගේ විශ්වාසය</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black leading-[1.15] tracking-tight">
              ඔබගේ Online පන්ති සඳහා{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-300 to-indigo-400">
                Smart Zoom Control Panel
              </span>{" "}
              එකක්!
            </h1>

            <p className="text-sm sm:text-base text-slate-400 leading-relaxed max-w-2xl mx-auto lg:mx-0">
              පැය 40 කාල සීමාවක් නැත! Host Key හෝ වෙනම Zoom Accounts වලට Log වෙවී කරදර වෙන්න ඕනෙත් නැත.{" "}
              <strong className="text-slate-200">Unlimited Cloud Recording</strong> සහ{" "}
              <strong className="text-slate-200">1-Click Instant Class Start</strong> සමඟ ඔබේ නමින්ම පන්ති පවත්වන්න.
            </p>

            {/* PRIMARY & SECONDARY CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
              <button
                onClick={() => openOnboarding("PAID", "30_days")}
                className="w-full sm:w-auto px-7 py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black text-sm shadow-2xl shadow-blue-600/30 transition-all transform hover:-translate-y-0.5 cursor-pointer flex items-center justify-center gap-2"
              >
                <span>🚀 දැන්ම පැකේජය ලබාගන්න (Instant Active)</span>
              </button>

              <button
                onClick={() => openOnboarding("PREVIEW")}
                className="w-full sm:w-auto px-6 py-4 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-slate-200 font-bold text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <span>👀 නොමිලේ ගිණුමක් සාදා Dashboard බලන්න</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-5 pt-2 text-xs text-slate-400 font-medium">
              <span className="flex items-center gap-1.5">✅ තත්පර 30න් Account Active</span>
              <span className="flex items-center gap-1.5">✅ 24/7 WhatsApp Support</span>
              <span className="flex items-center gap-1.5">✅ HD Cloud Recordings</span>
            </div>
          </div>

          {/* RIGHT INTERACTIVE MOCKUP PREVIEW */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md">
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 via-cyan-500 to-indigo-600 rounded-3xl blur opacity-30 animate-pulse" />
              <div className="relative bg-[#0b132b] border border-slate-800 rounded-3xl p-5 shadow-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center font-black text-sm">
                      N
                    </div>
                    <div>
                      <p className="text-xs font-black text-white">ආයුබෝවන්, Nuwan Sir! 👋</p>
                      <p className="text-[10px] text-emerald-400 font-bold">● Active Pro Control Panel</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono bg-slate-950 px-2.5 py-1 rounded-lg text-blue-400 border border-slate-800">
                    100 Pro
                  </span>
                </div>

                {/* Live Class Card Animation */}
                <div className="bg-slate-950/90 border border-blue-900/40 rounded-2xl p-4 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800/50 animate-pulse">
                      ● READY TO START
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">⏳ 02 Hrs 00 Min</span>
                  </div>
                  <p className="text-xs font-bold text-slate-100">2026 A/L Theory - Special Revision Class</p>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div className="py-2 rounded-xl bg-blue-600 text-center text-[11px] font-black text-white shadow-md">
                      ▶️ Start Class (1-Click)
                    </div>
                    <div className="py-2 rounded-xl bg-emerald-600/20 border border-emerald-600/40 text-center text-[11px] font-bold text-emerald-300">
                      📋 Copy Student Link
                    </div>
                  </div>
                </div>

                {/* Auto Cloud Recording Card */}
                <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-3.5 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="text-lg">☁️</span>
                    <div>
                      <p className="text-[11px] font-bold text-slate-200">Auto HD Cloud Recording</p>
                      <p className="text-[10px] text-slate-400">පන්තිය අවසන් වූ පසු Dashboard එකටම ලැබේ</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/80 px-2 py-1 rounded-lg border border-emerald-800/40">
                    FREE
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES GRID */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-12 border-t border-slate-900/80">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <h2 className="text-2xl sm:text-3xl font-black text-white">ඇයි ගුරුවරුන් Digimart තෝරාගන්නේ?</h2>
          <p className="text-xs sm:text-sm text-slate-400">
            සාමාන්‍ය Zoom ගිණුමකට වඩා ඔබේ කාලය සහ මුදල් ඉතිරි කරන සුවිශේෂී පහසුකම්
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: "⚡",
              title: "Zero-Delay Start",
              desc: "Zoom එකට වෙනම Log වෙන්න හෝ Host Key ගහන්න ඕනේ නෑ. Dashboard එකේ Start button එක එබූ සැණින් Host ලෙස පන්තිය ඇරඹේ.",
            },
            {
              icon: "☁️",
              title: "Unlimited Cloud Recording",
              desc: "පරිගණකයේ Hard Disk පිරෙන්නේ නැත. පන්තිය අවසන් වූ පසු High-Speed Cloud Link එකක් Dashboard එකටම ස්වයංක්‍රීයව ලැබේ.",
            },
            {
              icon: "♾️",
              title: "24 Hours Non-Stop",
              desc: "මිනිත්තු 40න් කැඩෙන්නේ නැත. එක දිගට පැය 24ක් වුවද කිසිදු බාධාවකින් තොරව පන්ති පැවැත්විය හැක.",
            },
            {
              icon: "📲",
              title: "1-Click WhatsApp Share",
              desc: "සිසුන්ට යැවිය යුතු Meeting ID, Passcode සහ Join Link එක ලස්සනට සැකසී එක Click එකකින් Copy කරගත හැක.",
            },
          ].map((feat, i) => (
            <div
              key={i}
              className="bg-[#0b132b]/80 hover:bg-[#0e1938] border border-slate-800/80 p-5 rounded-2xl transition-all hover:-translate-y-1 space-y-2.5"
            >
              <div className="w-11 h-11 rounded-xl bg-blue-950/80 border border-blue-800/40 flex items-center justify-center text-xl">
                {feat.icon}
              </div>
              <h3 className="text-sm font-black text-slate-100">{feat.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{feat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* PRICING SECTION */}
      <section id="pricing" className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-14">
        <div className="text-center max-w-xl mx-auto mb-10 space-y-2">
          <h2 className="text-2xl sm:text-3xl font-black text-white">සරල සහ පැහැදිලි පැකේජ ගාස්තු</h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Bank Slip එක Upload කළ සැණින් ඔබගේ ගිණුම ස්වයංක්‍රීයව සක්‍රීය (Active) වේ!
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 15 DAYS PACKAGE */}
          <div className="bg-[#0b132b] border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <span className="text-[11px] font-bold uppercase px-3 py-1 rounded-full bg-slate-900 text-blue-400 border border-slate-800">
                15 Days Starter Plan
              </span>
              <div className="flex items-baseline gap-2 pt-2">
                <span className="text-3xl sm:text-4xl font-black text-white">LKR 700</span>
                <span className="text-xs text-slate-400">/ දින 15ක් සඳහා</span>
              </div>
              <ul className="space-y-2.5 pt-3 text-xs text-slate-300">
                <li>✅ සිසුන් 100 දෙනෙකු දක්වා (100 Participants)</li>
                <li>✅ Unlimited Cloud Recordings</li>
                <li>✅ Dedicated Zoom Control Panel</li>
                <li>✅ Instant Activation (Slip Upload කළ සැණින්)</li>
              </ul>
            </div>
            <button
              onClick={() => openOnboarding("PAID", "15_days")}
              className="w-full py-3.5 rounded-2xl bg-slate-800 hover:bg-blue-600 text-white font-black text-xs transition cursor-pointer"
            >
              🚀 LKR 700 පැකේජය ලබාගන්න
            </button>
          </div>

          {/* 30 DAYS POPULAR PACKAGE */}
          <div className="bg-gradient-to-b from-blue-950/60 to-[#0b132b] border-2 border-blue-500/70 rounded-3xl p-6 sm:p-8 flex flex-col justify-between space-y-6 relative shadow-2xl shadow-blue-900/20">
            <div className="absolute -top-3.5 right-6 bg-blue-600 text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider shadow-lg">
              🔥 Most Popular
            </div>
            <div className="space-y-3">
              <span className="text-[11px] font-bold uppercase px-3 py-1 rounded-full bg-blue-900/50 text-blue-300 border border-blue-700/50">
                30 Days Full Pro Plan
              </span>
              <div className="flex items-baseline gap-2 pt-2">
                <span className="text-3xl sm:text-4xl font-black text-white">LKR 1,400</span>
                <span className="text-xs text-slate-400">/ දින 30ක් සඳහා</span>
              </div>
              <ul className="space-y-2.5 pt-3 text-xs text-slate-200">
                <li>✅ සිසුන් 100 දෙනෙකු දක්වා (100 Participants)</li>
                <li>✅ Unlimited HD Cloud Recordings</li>
                <li>✅ Dedicated Zoom Control Panel</li>
                <li>✅ Instant Activation + 24/7 Priority Support</li>
              </ul>
            </div>
            <button
              onClick={() => openOnboarding("PAID", "30_days")}
              className="w-full py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-black text-xs shadow-lg shadow-blue-600/30 transition cursor-pointer"
            >
              ⚡ LKR 1,400 පැකේජය දැන්ම Active කරගන්න
            </button>
          </div>
        </div>
      </section>

      {/* ONBOARDING / REGISTRATION MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-[#0b132b] border border-slate-800 rounded-3xl max-w-lg w-full p-5 sm:p-7 shadow-2xl relative my-auto space-y-5">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center text-xs font-bold cursor-pointer"
            >
              ✕
            </button>

            {!createdCreds ? (
              <>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setMode("PAID")}
                      className={`px-3 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition ${
                        mode === "PAID"
                          ? "bg-blue-600 text-white"
                          : "bg-slate-900 text-slate-400 hover:text-white"
                      }`}
                    >
                      💳 Instant Activation (Pay & Start)
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode("PREVIEW")}
                      className={`px-3 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition ${
                        mode === "PREVIEW"
                          ? "bg-purple-600 text-white"
                          : "bg-slate-900 text-slate-400 hover:text-white"
                      }`}
                    >
                      👀 Free Preview Account
                    </button>
                  </div>
                  <h3 className="text-lg font-black text-white pt-2">
                    {mode === "PAID"
                      ? "ඔබගේ Control Panel ගිණුම සාදා සක්‍රීය කරගන්න"
                      : "නොමිලේ ගිණුමක් සාදා Dashboard එක බලන්න"}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {mode === "PAID"
                      ? "Bank Slip එක Upload කළ සැණින් ඔබට Login විස්තර ලැබී පන්ති ආරම්භ කළ හැක."
                      : "මුදල් ගෙවීමට පෙර Dashboard එක ඇතුළත පහසුකම් පරීක්ෂා කර බැලිය හැක."}
                  </p>
                </div>

                {errorMsg && (
                  <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-800 text-rose-300 text-xs font-bold">
                    ⚠️ {errorMsg}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 mb-1">
                        ඔබගේ නම (Teacher Name) *
                      </label>
                      <input
                        type="text"
                        required
                        value={teacherName}
                        onChange={(e) => setTeacherName(e.target.value)}
                        placeholder="උදා: Nuwan Sameera"
                        className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 mb-1">
                        WhatsApp අංකය *
                      </label>
                      <input
                        type="tel"
                        required
                        value={whatsappNumber}
                        onChange={(e) => setWhatsappNumber(e.target.value)}
                        placeholder="0771234567"
                        className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>

                  {/* PROFILE PICTURE UPLOAD */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">
                      Profile Picture (Optional - Dashboard එකේ පෙන්වීමට)
                    </label>
                    <div className="flex items-center gap-3 bg-slate-950 border border-slate-800 p-2.5 rounded-xl">
                      {profilePreview ? (
                        <img
                          src={profilePreview}
                          alt="Preview"
                          className="w-10 h-10 rounded-xl object-cover border border-blue-500"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-sm">
                          🖼️
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleProfileChange}
                        className="text-xs text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-slate-800 file:text-blue-400 hover:file:bg-slate-700 cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* BANK DETAILS & SLIP UPLOAD (ONLY FOR PAID MODE) */}
                  {mode === "PAID" && (
                    <div className="space-y-3 pt-1">
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedPkg("15_days")}
                          className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                            selectedPkg === "15_days"
                              ? "bg-blue-950/60 border-blue-500 text-white"
                              : "bg-slate-950 border-slate-800 text-slate-400"
                          }`}
                        >
                          <p className="text-[10px] font-bold">15 Days Plan</p>
                          <p className="text-sm font-black text-blue-400">LKR 700</p>
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedPkg("30_days")}
                          className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                            selectedPkg === "30_days"
                              ? "bg-blue-950/60 border-blue-500 text-white"
                              : "bg-slate-950 border-slate-800 text-slate-400"
                          }`}
                        >
                          <p className="text-[10px] font-bold">30 Days Plan</p>
                          <p className="text-sm font-black text-emerald-400">LKR 1,400</p>
                        </button>
                      </div>

                      {/* BANK ACCOUNT CARD */}
                      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3.5 space-y-1.5 text-xs">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-amber-400">🏦 Sampath Bank Details</span>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText("105557536154");
                              setCopiedBank(true);
                              setTimeout(() => setCopiedBank(false), 2000);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[10px] font-bold text-blue-300 cursor-pointer"
                          >
                            {copiedBank ? "✅ Copied!" : "📋 Copy Acc No"}
                          </button>
                        </div>
                        <p className="font-mono text-sm font-black text-white">1055 5753 6154</p>
                        <p className="text-[11px] text-slate-400">Name: S D N S Deshapriya | Branch: Mawanella</p>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-emerald-400 mb-1">
                          Payment Slip එක Upload කරන්න (Image / PDF) *
                        </label>
                        <input
                          type="file"
                          required
                          accept="image/*,.pdf"
                          onChange={(e) => setSlipFile(e.target.files?.[0] || null)}
                          className="w-full p-2.5 bg-slate-950 border border-emerald-800/60 rounded-xl text-xs text-slate-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-emerald-600 file:text-white cursor-pointer"
                        />
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className={`w-full py-3.5 rounded-2xl font-black text-xs text-white shadow-xl transition cursor-pointer ${
                      mode === "PAID"
                        ? "bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-500 hover:to-emerald-500"
                        : "bg-purple-600 hover:bg-purple-500"
                    }`}
                  >
                    {submitting
                      ? "⚙️ ගිණුම සකසමින් පවතී..."
                      : mode === "PAID"
                      ? "✅ Slip Upload කර දැන්ම Active කරන්න"
                      : "👀 Free Preview ගිණුම සාදන්න"}
                  </button>
                </form>
              </>
            ) : (
              /* SUCCESS CREDENTIALS SCREEN */
              <div className="space-y-5 text-center py-2">
                <div className="w-14 h-14 rounded-2xl bg-emerald-950 border border-emerald-700 text-emerald-400 flex items-center justify-center text-2xl mx-auto shadow-lg">
                  🎉
                </div>
                <div className="space-y-1">
                  <h3 className="text-lg font-black text-white">ඔබගේ ගිණුම සාර්ථකව සැකසුණා!</h3>
                  <p className="text-xs text-slate-400">
                    පහත Login විස්තර Copy කර සුරක්ෂිතව තබාගන්න. ඔබට දැන්ම Control Panel එකට පිවිසිය හැක.
                  </p>
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-left font-mono text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Teacher ID:</span>
                    <span className="text-blue-400 font-bold">{createdCreds.teacher_id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Username:</span>
                    <span className="text-emerald-400 font-black">{createdCreds.username}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Password:</span>
                    <span className="text-amber-400 font-black">{createdCreds.password}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Status:</span>
                    <span className="text-white font-bold">
                      {createdCreds.payment_status === "PAID" ? "✅ Active (Slip Under Review)" : "👀 Preview Mode (Unpaid)"}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    onClick={copyCredentialsText}
                    className="py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition cursor-pointer"
                  >
                    {copiedCreds ? "✅ විස්තර Copy විය!" : "📋 Login විස්තර Copy කරන්න"}
                  </button>
                  <button
                    onClick={handleDirectEnterDashboard}
                    className="py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-black text-xs shadow-lg shadow-blue-600/25 transition cursor-pointer"
                  >
                    🚀 Control Panel එකට පිවිසෙන්න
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
