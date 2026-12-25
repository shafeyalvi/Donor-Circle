import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { API_URL } from "../config";

const btn = "mt-6 block w-full rounded-full bg-gradient-to-b from-[#157a30] to-[#0b5a27] py-4 text-center text-lg font-bold text-white shadow-lg shadow-green-900/20 disabled:opacity-50";

export default function OtpScreen({ email }) {
  const [code, setCode] = useState("");
  const [time, setTime] = useState(60);
  const [msg, setMsg] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (time <= 0) return;
    const t = setTimeout(() => setTime(time - 1), 1000);
    return () => clearTimeout(t);
  }, [time]);

  const post = async (path, body) => {
    try {
      const r = await fetch(`${API_URL}/api/auth/${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await r.json();
      setMsg(data.message);
      return r.ok;
    } catch {
      setMsg("Server error, please try again");
      return false;
    }
  };

  const verify = async () => {
    if (await post("verify-otp", { email, code })) setDone(true);
  };

  const resend = async () => {
    if (await post("resend-otp", { email })) setTime(60);
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#f4f6f8] pt-20">
      {/* Top waves */}
      <svg viewBox="0 0 400 160" preserveAspectRatio="none" className="absolute left-0 top-20 h-40 w-full">
        <path d="M0 0H200C150 15 135 50 90 58S25 90 0 140Z" fill="#2e8b45" opacity="0.18" />
        <path d="M0 0H100C80 35 30 40 0 70Z" fill="#2e8b45" opacity="0.5" />
      </svg>

      <div className="relative mx-4 mt-16 rounded-3xl bg-white px-6 pb-8 pt-4 text-center shadow-xl sm:mx-auto sm:w-full sm:max-w-md">
        {/* Mail icon */}
        <svg viewBox="0 0 200 130" className="mx-auto w-48">
          <path d="M30 70C15 45 35 25 60 30C70 5 120 5 135 28C165 20 190 45 178 70C190 105 150 118 110 108C70 122 20 108 30 70Z" fill="#e3f0e5" />
          <ellipse cx="100" cy="118" rx="80" ry="6" fill="#e8ecee" />
          <rect x="45" y="30" width="105" height="72" rx="8" fill="#0f5a29" />
          <path d="M49 35l48 38 49-38" fill="none" stroke="white" strokeWidth="4" />
          <circle cx="139" cy="85" r="21" fill="white" stroke="#0f5a29" strokeWidth="4" />
          <path d="M130 85l7 7 12-14" fill="none" stroke="#0f5a29" strokeWidth="5" />
          <path d="M154 25V8M165 30l12-13M171 44l17-3" stroke="#0f5a29" strokeWidth="4" strokeLinecap="round" />
        </svg>

        {done ? (
          <>
            <h1 className="mt-2 text-3xl font-extrabold text-slate-900">Email verified</h1>
            <p className="mt-3 text-slate-500">Your email has been successfully verified. You can now continue.</p>
            <Link to="/login" reloadDocument className={btn}>Login →</Link>
          </>
        ) : (
          <>
            <h1 className="mt-2 text-2xl font-extrabold text-slate-900">Verify your email</h1>
            <p className="mt-2 text-slate-500">We sent a code to {email} (check spam too)</p>
            <input
              inputMode="numeric"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              placeholder="6-digit code"
              className="mt-5 w-full rounded-xl border py-3 text-center text-2xl tracking-widest"
            />
            <button onClick={verify} disabled={code.length !== 6} className={btn}>Verify</button>
            <button onClick={resend} disabled={time > 0} className="mt-4 font-semibold text-[#0f5a29] disabled:text-slate-400">
              {time > 0 ? `Resend (${time}s)` : "Resend code"}
            </button>
            <p className="mt-3 text-sm text-slate-600">{msg}</p>
          </>
        )}
      </div>

      {/* Bottom waves */}
      <svg viewBox="0 0 400 160" preserveAspectRatio="none" className="relative mt-auto block h-44 w-full">
        <path d="M0 25C70 30 140 70 170 160H0Z" fill="#2e8b45" opacity="0.07" />
        <path d="M150 160C270 145 310 60 400 0V160Z" fill="#2e8b45" opacity="0.2" />
        <path d="M180 160C290 145 330 95 400 70V160Z" fill="#2e8b45" opacity="0.8" />
      </svg>

      {/* Footer */}
      <div className="relative border-t bg-white">
        <div className="flex items-center justify-center gap-4 px-4 py-4">
          <span className="text-xl font-extrabold text-[#0f5a29]">
            Donor<span className="text-[#f4511e]">Circle</span>
          </span>
          <span className="h-8 w-px bg-slate-300" />
          <span className="text-sm font-semibold text-slate-600">Together for a better tomorrow</span>
        </div>
        <div className="rounded-t-[50%] bg-[#07381c] py-5 text-center text-sm text-white">
          Powered by <b>Donor Circle</b>
        </div>
      </div>
    </div>
  );
}
