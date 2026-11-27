import React, { useState, useEffect, useRef } from "react";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";

export default function App() {
  const [isLampOn, setIsLampOn] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);

  // د حقیقي تار د کش کولو (dx, dy) او بېرته خپل ځای ته د تګ حالت
  const [cordPos, setCordPos] = useState({ x: 0, y: 0 });
  const isDraggingRef = useRef(false);
  const startPointerRef = useRef({ x: 0, y: 0 });
  const rafRef = useRef(null);

  const toggleLamp = () => {
    setIsLampOn((prev) => !prev);
  };

  // کله چې کاروونکی تار پرېږدي، تار بېرته خپل اصلي ځای (0, 0) ته ورګرځي
  useEffect(() => {
    if (isDraggingRef.current) return;
    if (Math.abs(cordPos.x) < 0.2 && Math.abs(cordPos.y) < 0.2) {
      if (cordPos.x !== 0 || cordPos.y !== 0) {
        setCordPos({ x: 0, y: 0 });
      }
      return;
    }

    rafRef.current = requestAnimationFrame(() => {
      setCordPos((prev) => ({
        x: prev.x * 0.72,
        y: prev.y * 0.72,
      }));
    });

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [cordPos]);

  const handleCordPointerDown = (e) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    isDraggingRef.current = true;
    startPointerRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleCordPointerMove = (e) => {
    if (!isDraggingRef.current) return;
    const rawDx = e.clientX - startPointerRef.current.x;
    const rawDy = e.clientY - startPointerRef.current.y;

    // کوم لوري ته چې کش شي هماغه لوري ته حرکت، خو د مناسب حد دننه
    const clampedX = Math.max(-42, Math.min(48, rawDx * 0.85));
    const clampedY = Math.max(-12, Math.min(64, rawDy * 0.85));
    setCordPos({ x: clampedX, y: clampedY });
  };

  const handleCordPointerUp = (e) => {
    if (!isDraggingRef.current) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    const pullDistance = Math.hypot(cordPos.x, cordPos.y);
    isDraggingRef.current = false;

    // که کش شوی وي یا ساده کلیک شوی وي، لیمپ بدل کړئ
    if (pullDistance >= 14 || pullDistance < 3) {
      toggleLamp();
    }

    // د بېرته ورګرځېدو پروسه پیل کړئ
    setCordPos((prev) => ({ x: prev.x * 0.99, y: prev.y * 0.99 }));
  };

  // د تار د پای او منځني منحني ټکي مختصات
  const anchorX = 4;
  const anchorY = 0;
  const tipX = 38 + cordPos.x;
  const tipY = 92 + cordPos.y;
  const ctrlX = (anchorX + tipX) * 0.5 - 6 + cordPos.x * 0.25;
  const ctrlY = (anchorY + tipY) * 0.5 + 4;

  return (
    <div className="min-h-screen bg-[#0c0a09] text-white flex flex-col justify-between relative overflow-hidden font-sans selection:bg-amber-400 selection:text-black">
      {/* د دفتر دیوال او شالید رڼا */}
      <div
        className="pointer-events-none absolute inset-0 transition-all duration-500"
        style={{
          background: isLampOn
            ? "radial-gradient(circle at 28% 40%, rgba(224, 162, 86, 0.22) 0%, rgba(58, 41, 29, 0.55) 45%, rgba(15, 12, 10, 0.97) 85%)"
            : "radial-gradient(circle at 28% 40%, rgba(44, 35, 29, 0.25) 0%, rgba(16, 13, 11, 0.88) 55%, rgba(8, 7, 6, 1) 100%)",
        }}
      />

      {/* په شالید کې د دفتر شیلف او نرمې دیوالي کرښې */}
      <div className="pointer-events-none hidden lg:flex flex-col justify-between absolute top-10 left-10 w-64 h-44 rounded-lg border border-white/[0.05] bg-white/[0.015] p-3 opacity-50">
        <div className="flex items-end gap-1.5 h-16 border-b border-amber-200/10 pb-1">
          <span className="w-3 h-12 rounded-t-sm bg-[#3a281e]" />
          <span className="w-2.5 h-14 rounded-t-sm bg-[#4b3426]" />
          <span className="w-4 h-10 rounded-t-sm bg-[#2e2119]" />
          <span className="w-3 h-13 rounded-t-sm bg-[#593d2c]" />
          <span className="w-2 h-11 rounded-t-sm bg-[#3d2b20]" />
        </div>
        <div className="flex items-end gap-1.5 h-16 border-b border-amber-200/10 pb-1">
          <span className="w-4 h-11 rounded-t-sm bg-[#2c2018]" />
          <span className="w-2.5 h-13 rounded-t-sm bg-[#463124]" />
          <span className="w-3.5 h-9 rounded-t-sm bg-[#36261c]" />
          <span className="w-3 h-14 rounded-t-sm bg-[#523929]" />
        </div>
      </div>

      {/* اصلي منځپانګه: پر مېز لیمپ، کتابونه، میک بوک او لاګ ان کارډ */}
      <div className="relative z-10 flex-1 flex items-end justify-center px-4 md:px-10 pt-10">
        <div className="w-full max-w-6xl flex flex-col md:flex-row items-center md:items-end justify-between gap-10 md:gap-8 pb-1">
          {/* کیڼ اړخ: ډیسک لیمپ + د Data Science او AI کتابونه */}
          <div className="relative flex items-end justify-center gap-4 sm:gap-6 select-none md:ml-4">
            {/* د لیمپ پر مېز سیوری */}
            <div
              className="pointer-events-none absolute -bottom-1 left-12 w-44 h-5 rounded-full blur-sm transition-all duration-300"
              style={{
                background: isLampOn
                  ? "radial-gradient(ellipse at center, rgba(0,0,0,0.88) 0%, rgba(245,158,11,0.22) 60%, transparent 80%)"
                  : "radial-gradient(ellipse at center, rgba(0,0,0,0.92) 0%, transparent 75%)",
              }}
            />

            {/* د Data Science او AI کتابونو سټیک پر مېز */}
            <div className="hidden sm:flex flex-col items-center z-10 mb-0.5">
              {/* پورتنی کتاب: Artificial Intelligence */}
              <div className="w-28 h-5 rounded-r-md rounded-l-[2px] bg-gradient-to-r from-[#6b2f1d] via-[#8c3f27] to-[#572415] border-l-4 border-[#d9a760] shadow-md flex items-center justify-center px-2">
                <span className="text-[8px] font-semibold tracking-wider uppercase text-amber-100/90 truncate">
                  AI Systems
                </span>
              </div>
              {/* منځنی کتاب: Machine Learning */}
              <div className="w-32 h-6 rounded-r-md rounded-l-[2px] bg-gradient-to-r from-[#1f3a4d] via-[#2b4f69] to-[#172b3a] border-l-4 border-[#93c5fd] shadow-md flex items-center justify-center px-2">
                <span className="text-[8px] font-semibold tracking-wider uppercase text-sky-100/90 truncate">
                  Machine Learning
                </span>
              </div>
              {/* لاندنی کتاب: Data Science */}
              <div className="w-36 h-6 rounded-r-md rounded-l-[2px] bg-gradient-to-r from-[#283b2c] via-[#38523d] to-[#1d2b20] border-l-4 border-[#fcd34d] shadow-lg flex items-center justify-center px-2">
                <span className="text-[8.5px] font-semibold tracking-wider uppercase text-amber-200/90 truncate">
                  Data Science
                </span>
              </div>
            </div>

            {/* کلاسیک ډیسک لیمپ */}
            <div className="relative flex flex-col items-center">
              {/* مخروطي شیډ */}
              <button
                type="button"
                onClick={toggleLamp}
                title={isLampOn ? "Turn lamp off" : "Turn lamp on"}
                className="relative focus:outline-none cursor-pointer z-20"
              >
                <svg
                  width="186"
                  height="132"
                  viewBox="0 0 186 132"
                  className="overflow-visible drop-shadow-[0_12px_24px_rgba(0,0,0,0.72)]"
                >
                  <defs>
                    <linearGradient id="officeShadeOn" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#cf8f48" />
                      <stop offset="30%" stopColor="#ffdfa8" />
                      <stop offset="56%" stopColor="#fff4db" />
                      <stop offset="82%" stopColor="#df9f56" />
                      <stop offset="100%" stopColor="#ad6f2e" />
                    </linearGradient>
                    <linearGradient id="officeShadeOff" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#241f1c" />
                      <stop offset="50%" stopColor="#38312c" />
                      <stop offset="100%" stopColor="#191614" />
                    </linearGradient>
                    <radialGradient id="officeBulbGlow" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#ffffff" />
                      <stop offset="45%" stopColor="#fde68a" />
                      <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                    </radialGradient>
                  </defs>

                  <path
                    d="M 42 12 Q 93 6 144 12 L 172 110 Q 93 122 14 110 Z"
                    fill={isLampOn ? "url(#officeShadeOn)" : "url(#officeShadeOff)"}
                    stroke={isLampOn ? "#ffe8bd" : "#443c37"}
                    strokeWidth="1.2"
                  />

                  <ellipse
                    cx="93"
                    cy="111"
                    rx="79"
                    ry="10.5"
                    fill={isLampOn ? "#ffebc2" : "#161311"}
                  />

                  {isLampOn && (
                    <>
                      <circle cx="93" cy="110" r="33" fill="url(#officeBulbGlow)" />
                      <ellipse cx="93" cy="113" rx="14" ry="10.5" fill="#fffbeb" />
                    </>
                  )}
                </svg>
              </button>

              {/* حقیقي د کشولو تار: کوم لوري ته یې کش کړئ هغه لوري ته ځي او پرېښودو سره بېرته خپل ځای ته ګرځي */}
              <div
                onPointerDown={handleCordPointerDown}
                onPointerMove={handleCordPointerMove}
                onPointerUp={handleCordPointerUp}
                onPointerCancel={handleCordPointerUp}
                title="Drag cord in any direction and release to toggle lamp"
                className="absolute top-[104px] left-[120px] z-30 cursor-grab active:cursor-grabbing touch-none flex items-start"
              >
                <svg
                  width="110"
                  height="165"
                  viewBox="-25 0 110 165"
                  className="overflow-visible"
                >
                  <path
                    d={`M ${anchorX} ${anchorY} Q ${ctrlX} ${ctrlY} ${tipX} ${tipY}`}
                    fill="none"
                    stroke={isLampOn ? "#f5deb3" : "#78716c"}
                    strokeWidth="1.7"
                    strokeDasharray="2 1.5"
                  />
                  <circle
                    cx={tipX}
                    cy={tipY + 2}
                    r="4"
                    fill={isLampOn ? "#fde68a" : "#57534e"}
                  />
                </svg>
                <span
                  style={{
                    transform: `translate(${cordPos.x - 16}px, ${62 + cordPos.y}px)`,
                  }}
                  className="hidden sm:inline-block text-[9px] tracking-[0.15em] uppercase text-amber-200/50 whitespace-nowrap pointer-events-none"
                >
                  {isLampOn ? "Pull to turn off" : "Pull to turn on"}
                </span>
              </div>

              {/* د لیمپ پایه او ګرده اډه */}
              <div className="flex flex-col items-center -mt-3 pointer-events-none z-10">
                <div className="w-5 h-4 rounded-b-md bg-gradient-to-r from-amber-700 via-amber-300 to-amber-700 shadow" />
                <div className="w-2.5 h-24 bg-gradient-to-r from-neutral-900 via-neutral-700 to-neutral-950" />
                <div className="w-4 h-2.5 rounded-sm bg-gradient-to-r from-amber-700 via-amber-300 to-amber-700 shadow-sm" />
                <div className="w-2.5 h-24 bg-gradient-to-r from-neutral-900 via-neutral-700 to-neutral-950" />
                <div className="w-7 h-2 rounded-t-full bg-gradient-to-r from-amber-800 via-amber-300 to-amber-800" />
                <div className="w-28 h-3.5 rounded-full bg-gradient-to-r from-neutral-950 via-neutral-700 to-neutral-950 border-t border-amber-300/30 shadow-[0_8px_20px_rgba(0,0,0,0.95)]" />
              </div>
            </div>
          </div>

          {/* منځ/ښي اړخ: پر مېز Apple MacBook (پروفایل/کږ زاویه) */}
          <div className="hidden xl:flex flex-col items-center select-none mb-0.5 z-10">
            {/* د MacBook سکرین */}
            <div className="w-44 h-28 rounded-t-xl bg-[#18191b] border-2 border-[#3a3d42] p-1.5 shadow-2xl relative">
              <div
                className="w-full h-full rounded-md overflow-hidden flex flex-col justify-between p-2"
                style={{
                  background: isLampOn
                    ? "linear-gradient(135deg, #2b3a4a 0%, #171e26 55%, #0f1318 100%)"
                    : "linear-gradient(135deg, #111317 0%, #090a0c 100%)",
                }}
              >
                <div className="flex items-center justify-between text-[7px] text-amber-200/70 font-mono">
                  <span>notebook.ipynb</span>
                  <span>DS & AI</span>
                </div>
                <div className="space-y-1 font-mono text-[6.5px] text-neutral-300/80">
                  <div className="h-1 w-24 rounded bg-amber-300/40" />
                  <div className="h-1 w-20 rounded bg-sky-300/35" />
                  <div className="h-1 w-28 rounded bg-white/20" />
                </div>
                <div className="flex justify-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-white/20" />
                </div>
              </div>
            </div>
            {/* د MacBook بیس / کیبورډ برخه */}
            <div className="w-52 h-2.5 rounded-b-lg bg-gradient-to-b from-[#6e737a] via-[#4a4e54] to-[#2c2f33] shadow-lg" />
          </div>

          {/* ښي اړخ: د لاګ ان کارډ */}
          <div
            className={`w-full max-w-[390px] rounded-2xl p-7 md:p-8 border transition-colors duration-300 mb-6 md:mb-10 ${
              isLampOn
                ? "bg-[#15110f]/95 border-amber-500/20 shadow-[0_28px_80px_rgba(0,0,0,0.9)]"
                : "bg-[#110e0c]/55 border-white/5 opacity-35 pointer-events-none"
            }`}
          >
            <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-amber-400/80 mb-2">
              Studio Access
            </p>
            <h1 className="text-3xl font-serif font-semibold tracking-tight text-white">
              Welcome back.
            </h1>
            <p className="text-lg font-serif italic text-neutral-300/90 mt-0.5">
              Pull up a chair.
            </p>

            <form onSubmit={(e) => e.preventDefault()} className="mt-6 space-y-4">
              <div>
                <label className="block text-[10px] font-semibold tracking-[0.15em] uppercase text-neutral-400 mb-1.5">
                  Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-neutral-500 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-lg bg-[#1d1815] border border-white/10 focus:border-amber-300/60 pl-10 pr-3.5 py-2.5 text-sm text-white placeholder-neutral-500 outline-none transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold tracking-[0.15em] uppercase text-neutral-400 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-neutral-500 absolute left-3.5 top-3" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-lg bg-[#1d1815] border border-white/10 focus:border-amber-300/60 pl-10 pr-14 py-2.5 text-sm text-white placeholder-neutral-500 outline-none transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-[10px] font-semibold tracking-wider uppercase text-neutral-400 hover:text-amber-300 flex items-center gap-1 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{showPassword ? "Hide" : "Show"}</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-neutral-400 pt-1">
                <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="rounded border-white/20 bg-[#1d1815] accent-amber-400"
                  />
                  <span>Keep me signed in</span>
                </label>
                <button
                  type="button"
                  className="text-neutral-400 hover:text-amber-300 transition cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                className="w-full mt-2 rounded-lg bg-gradient-to-r from-[#f6d399] to-[#eab668] hover:from-[#fae0b3] hover:to-[#f0c27b] text-neutral-950 font-semibold py-2.5 text-sm shadow-[0_10px_30px_rgba(246,211,153,0.2)] transition cursor-pointer"
              >
                Sign in
              </button>

              <div className="relative py-2 flex items-center justify-center">
                <div className="border-t border-white/10 w-full" />
                <span className="px-3 text-[10px] uppercase tracking-widest text-neutral-500 bg-[#15110f]">
                  or
                </span>
                <div className="border-t border-white/10 w-full" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  className="rounded-lg bg-[#1d1815] hover:bg-white/[0.06] border border-white/10 py-2.5 text-xs font-medium text-neutral-200 flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <span>Apple</span>
                </button>
                <button
                  type="button"
                  className="rounded-lg bg-[#1d1815] hover:bg-white/[0.06] border border-white/10 py-2.5 text-xs font-medium text-neutral-200 flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <span>Google</span>
                </button>
              </div>

              <p className="text-center text-xs text-neutral-500 pt-2">
                No account?{" "}
                <button type="button" className="text-amber-300/90 hover:underline cursor-pointer">
                  Request invite
                </button>
              </p>
            </form>
          </div>
        </div>
      </div>

      {/* د دفتر د مېز سطحه (Office Desk) */}
      <div className="relative z-0 w-full h-24 md:h-28 border-t border-amber-200/15 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, #2d1e14 0%, #1d130d 40%, #110b08 100%)",
          }}
        />
        {isLampOn && (
          <div
            className="pointer-events-none absolute -top-6 left-[24%] -translate-x-1/2 w-[560px] h-28 rounded-full blur-xl"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(255, 223, 158, 0.34) 0%, rgba(217, 155, 82, 0.12) 55%, transparent 75%)",
            }}
          />
        )}
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-amber-200/35 to-transparent" />
      </div>
    </div>
  );
}
