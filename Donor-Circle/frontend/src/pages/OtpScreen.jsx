import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { API_URL } from "../config";

const btn = "mt-4 w-full rounded-xl bg-primary-600 py-3 font-bold text-white disabled:opacity-50";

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
      setMsg("Server error, dobara try karo");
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
    <div className="min-h-screen bg-slate-50 px-4 pt-28">
      <div className="mx-auto max-w-md rounded-3xl border bg-white p-8 text-center">
        {done ? (
          <>
            <h1 className="text-2xl font-bold">Email verified ✅</h1>
            <Link to="/login" className={`${btn} block`}>Login karo</Link>
          </>
        ) : (
          <>
            <h1 className="text-2xl font-bold">Email verify karo</h1>
            <p className="mt-2 text-slate-500">{email} par code bheja hai (spam bhi dekho)</p>
            <input
              inputMode="numeric"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              placeholder="6-digit code"
              className="mt-5 w-full rounded-xl border py-3 text-center text-2xl tracking-widest"
            />
            <button onClick={verify} disabled={code.length !== 6} className={btn}>Verify</button>
            <button onClick={resend} disabled={time > 0} className="mt-4 font-semibold text-primary-600 disabled:text-slate-400">
              {time > 0 ? `Resend (${time}s)` : "Resend code"}
            </button>
            <p className="mt-3 text-sm text-slate-600">{msg}</p>
          </>
        )}
      </div>
    </div>
  );
}
