import { useEffect, useState } from "react";
import { LOGO } from "@/lib/apr";
import SecurityBadges from "@/components/apr/SecurityBadges";

const FULL = 1400;
const DEV_LOGO = "https://base44.app/api/apps/6acfba2bbe6123d4e500ba2b/files/mp/public/6acfba2bbe6123d4e500ba2b/c46d5faa55a90ad904a83aeb236f4d9a_edusoftcare-logo.svg";

export default function Splash() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const timers = [
      setTimeout(() => setStep(1), 80),
      setTimeout(() => setStep(2), FULL),
      setTimeout(() => setStep(3), FULL + 520),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);
  if (step === 3) return null;
  const out = step >= 2;
  return (
    <div
      aria-hidden="true"
      className={"fixed inset-0 z-[100] bg-[#0f2340] grid place-items-center transition-opacity duration-500 " + (out ? "opacity-0 pointer-events-none" : "opacity-100")}
    >
      <div className={"flex flex-col items-center gap-5 px-6 transition-all duration-700 ease-out " + (step >= 1 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3")}>
        <img src={LOGO} alt="PVSA Puerto Ventanas S.A." className="h-16 w-auto" />
        <div className="text-center">
          <div className="font-heading text-[30px] leading-tight text-white">Programa APR</div>
          <div className="font-mono text-[11px] tracking-[.16em] text-[#7fd6d6] mt-1.5">PUERTO VENTANAS S.A.</div>
        </div>
        <div className="w-[132px] h-[3px] rounded-full bg-[#1f4344] overflow-hidden">
          <div className="h-full bg-[#7fd6d6] rounded-full" style={{ width: step >= 1 ? "100%" : "0%", transition: "width 1300ms cubic-bezier(.2,.7,.3,1)" }} />
        </div>
        <SecurityBadges />
      </div>
      <div className={"absolute bottom-[calc(env(safe-area-inset-bottom)+1.5rem)] left-0 right-0 flex flex-col items-center gap-2 transition-opacity duration-700 delay-300 " + (step >= 1 ? "opacity-100" : "opacity-0")}>
        <span className="font-mono text-[9.5px] tracking-[.16em] text-[#7088aa]">DESARROLLADO POR</span>
        <div className="rounded-md bg-white/95 px-3 py-1.5 shadow-sm">
          <img src={DEV_LOGO} alt="Edusoftcare" className="h-6 md:h-7 w-auto" />
        </div>
      </div>
    </div>
  );
}