import React from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useStudent } from "../../context/StudentContext";

function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

export default function CardFlip({
  num = "01",
  label,
  icon: Icon,
  title = "Choose Your Exam",
  description = "Select the competitive exam you're preparing for and get access to a structured curriculum.",
  actionText = "Explore Exams",
  actionLink = "/exams",
  className = "",
}) {
  const navigate = useNavigate();
  const { isAuthenticated, student } = useStudent();

  const handleAction = (e) => {
    e.stopPropagation();
    if (actionLink) {
      if ((!isAuthenticated && !student) && actionLink === '/assessment') {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        navigate('/register', { state: { redirectTo: '/assessment' } });
        return;
      }
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      navigate(actionLink);
    }
  };

  const stepTag = label || `0${num} / STEP`;

  return (
    <div
      onClick={handleAction}
      className={cn(
        "group relative flex flex-col justify-between h-full min-h-[220px] w-full p-6 rounded-2xl cursor-pointer transition-all duration-300 select-none",
        "bg-[#0e1921]/90 hover:bg-[#12202b] border border-[#1d3a47]/90 hover:border-[#3892ad]/60 hover:shadow-xl hover:shadow-[#245F73]/20",
        className
      )}
    >
      <div className="relative z-10 space-y-3.5">
        {/* Top Header: Step Tag & Number */}
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-mono font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border bg-[#142630]/90 text-[#BBBDBC] border-[#245F73]/40 group-hover:border-[#3892ad]/60 group-hover:text-[#64c4e3] transition-colors">
            {stepTag}
          </span>
          <span className="text-xs font-mono font-bold text-[#536b78] group-hover:text-[#BBBDBC] transition-colors">
            #{num}
          </span>
        </div>

        {/* Icon & Title */}
        <div className="flex items-center gap-3 pt-1">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border bg-[#245F73]/20 border-[#245F73]/40 text-[#3892ad] group-hover:bg-[#245F73]/35 group-hover:border-[#3892ad]/60 group-hover:scale-105 transition-all shrink-0">
            {Icon ? <Icon className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
          </div>
          <h3 className="font-bold text-base sm:text-lg tracking-tight text-[#F2F0EF] group-hover:text-[#64c4e3] transition-colors">
            {title}
          </h3>
        </div>

        {/* Short, crisp description */}
        <p className="text-xs sm:text-[13px] leading-relaxed text-[#BBBDBC] group-hover:text-[#F2F0EF]/90 transition-colors">
          {description}
        </p>
      </div>

      {/* Bottom Action Footer */}
      <div className="relative z-10 pt-4 mt-3 border-t flex items-center justify-between border-[#1d3a47]/80 group-hover:border-[#245F73]/80 transition-colors">
        <span className="text-xs font-semibold text-[#BBBDBC] group-hover:text-[#F2F0EF] flex items-center gap-1.5 transition-colors">
          {actionText}
        </span>
        <div className="flex h-7 w-7 items-center justify-center rounded-lg border bg-[#142630] border-[#1d3a47] text-[#BBBDBC] group-hover:bg-[#245F73] group-hover:border-[#3892ad] group-hover:text-[#F2F0EF] transition-all">
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </div>
      </div>
    </div>
  );
}
