import React, { useEffect, useState } from "react";
import { useEdit } from "./EditContext";
import EditableText from "./EditableText";

function nextBirthday(dateStr) {
  if (!dateStr) return null;
  const [, m, d] = dateStr.split("-").map(Number);
  const now = new Date();
  let target = new Date(now.getFullYear(), m - 1, d, 0, 0, 0);
  if (target.getTime() <= now.getTime()) {
    target = new Date(now.getFullYear() + 1, m - 1, d, 0, 0, 0);
  }
  return target;
}

function diff(target) {
  const ms = target.getTime() - Date.now();
  const abs = Math.max(0, ms);
  const days = Math.floor(abs / 86400000);
  const hours = Math.floor((abs % 86400000) / 3600000);
  const minutes = Math.floor((abs % 3600000) / 60000);
  const seconds = Math.floor((abs % 60000) / 1000);
  return { days, hours, minutes, seconds, isPast: ms < 0 };
}

function daysSince(dateStr) {
  if (!dateStr) return 0;
  const [y, m, d] = dateStr.split("-").map(Number);
  const start = new Date(y, m - 1, d);
  return Math.max(0, Math.floor((Date.now() - start.getTime()) / 86400000));
}

const Cell = ({ value, labelKey, testid }) => (
  <div className="paper p-4 md:p-6 min-w-[88px] md:min-w-[110px] text-center" data-testid={testid}>
    <div className="font-helv text-4xl md:text-6xl leading-none">{String(value).padStart(2, "0")}</div>
    <EditableText pathKey={labelKey} as="div" className="font-cute text-base md:text-lg mt-2 text-[color:var(--sage-700)]" />
  </div>
);

export default function Countdown() {
  const { content } = useEdit();
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, []);

  if (!content) return null;
  const target = nextBirthday(content.birthday_date);
  const t = target ? diff(target) : null;
  const together = daysSince(content.together_since);

  return (
    <section id="countdown" data-testid="countdown-section" className="relative px-6 py-20 md:py-28 dot-bg">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <EditableText pathKey="countdown.eyebrow" as="div" className="font-cute text-2xl text-[color:var(--sage-700)]" />
          <h2 className="font-helv text-4xl md:text-5xl mt-2 tracking-tight">
            {t?.isPast
              ? <EditableText pathKey="countdown.done" as="span" />
              : <EditableText pathKey="countdown.title_prefix" as="span" />
            }{" "}
            <EditableText pathKey="countdown.age_word" as="span" className="font-cute text-5xl md:text-6xl" />
          </h2>
        </div>

        {t && (
          <div className="flex flex-wrap items-center justify-center gap-4 md:gap-6">
            <Cell value={t.days}    labelKey="countdown.days_label"    testid="countdown-days" />
            <Cell value={t.hours}   labelKey="countdown.hours_label"   testid="countdown-hours" />
            <Cell value={t.minutes} labelKey="countdown.minutes_label" testid="countdown-minutes" />
            <Cell value={t.seconds} labelKey="countdown.seconds_label" testid="countdown-seconds" />
          </div>
        )}

        <div className="mt-14 paper-sage p-6 md:p-8 max-w-2xl mx-auto text-center" data-testid="days-together">
          <EditableText pathKey="countdown.together_eyebrow" as="div" className="font-cute text-xl text-[color:var(--sage-700)]" />
          <div className="font-helv text-3xl md:text-4xl mt-2">
            <EditableText pathKey="countdown.together_prefix" as="span" />{" "}
            <span className="font-cute text-5xl">{together}</span>{" "}
            <EditableText pathKey="countdown.together_suffix" as="span" />
          </div>
          <EditableText pathKey="countdown.together_caption" as="div" className="font-hand mt-3 text-base text-[color:var(--ink)]/70" />
        </div>
      </div>
    </section>
  );
}
