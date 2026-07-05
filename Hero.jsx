import React from "react";
import { Lily, Balloon, ChibiBear, Sparkle, Heart } from "./CuteSvgs";
import { useEdit } from "./EditContext";
import EditableText from "./EditableText";
import Sticker from "./Sticker";

export default function Hero() {
  const { content } = useEdit();
  if (!content) return null;

  return (
    <section
      data-testid="hero-section"
      className="relative w-full overflow-hidden grain"
      style={{ background: "linear-gradient(180deg, #e6ecdd 0%, #f3f6ee 60%, #fbfaf3 100%)" }}
    >
      {/* lilies */}
      <Sticker slotId="hero.lily.tl" defaultSize={120} animation="float-slow"
        style={{ top: "8%", left: "6%", "--r": "-12deg" }}
        render={(s) => <Lily size={s} />} />
      <Sticker slotId="hero.lily.tr" defaultSize={90} animation="float-med"
        style={{ top: "14%", right: "8%", "--r": "10deg" }}
        render={(s) => <Lily size={s} />} />
      <Sticker slotId="hero.lily.bl" defaultSize={70} animation="float-fast"
        style={{ bottom: "12%", left: "12%", "--r": "20deg" }}
        render={(s) => <Lily size={s} />} />
      <Sticker slotId="hero.lily.br" defaultSize={100} animation="float-med"
        style={{ bottom: "8%", right: "14%", "--r": "-6deg" }}
        render={(s) => <Lily size={s} />} />

      {/* balloons */}
      <Sticker slotId="hero.balloon.tl" defaultSize={72} animation="float-slow"
        style={{ top: "18%", left: "22%" }}
        render={(s) => <Balloon size={s} color="#b6c79a" />} />
      <Sticker slotId="hero.balloon.tr" defaultSize={56} animation="float-fast"
        style={{ top: "10%", right: "26%" }}
        render={(s) => <Balloon size={s} color="#161613" />} />
      <Sticker slotId="hero.balloon.br" defaultSize={64} animation="float-med"
        style={{ bottom: "22%", right: "30%" }}
        render={(s) => <Balloon size={s} color="#fbfaf3" />} />

      {/* chibi bears */}
      <Sticker slotId="hero.bear.l" defaultSize={130} animation="wiggle"
        style={{ bottom: "18%", left: "4%" }}
        render={(s) => <ChibiBear size={s} tone="milk" />} />
      <Sticker slotId="hero.bear.r" defaultSize={120} animation="wiggle"
        style={{ bottom: "16%", right: "4%" }}
        render={(s) => <ChibiBear size={s} tone="mocha" />} />

      {/* sparkles */}
      <Sticker slotId="hero.sparkle.1" defaultSize={22} animation="bob"
        style={{ top: "30%", left: "40%" }}
        render={(s) => <Sparkle size={s} />} />
      <Sticker slotId="hero.sparkle.2" defaultSize={18} animation="bob"
        style={{ top: "20%", right: "40%" }}
        render={(s) => <Sparkle size={s} />} />
      <Sticker slotId="hero.sparkle.3" defaultSize={26} animation="bob"
        style={{ bottom: "30%", left: "48%" }}
        render={(s) => <Sparkle size={s} />} />

      <div className="relative mx-auto max-w-5xl px-6 py-28 md:py-40 text-center">
        <EditableText
          pathKey="hero.eyebrow"
          as="div"
          className="font-cute text-2xl md:text-3xl text-[color:var(--sage-700)] fade-up"
          testid="hero-eyebrow"
        />
        <h1
          data-testid="hero-title"
          className="font-helv mt-4 text-5xl sm:text-6xl lg:text-8xl leading-[0.95] tracking-tight"
        >
          <EditableText pathKey="hero.title" as="span" className="fade-up inline-block" style={{ animationDelay: "0.1s" }} />{" "}
          <br />
          <EditableText
            pathKey="hero.name_display"
            fallback={content.her_name}
            as="span"
            testid="hero-name"
            className="fade-up inline-block shimmer-text"
            style={{ animationDelay: "0.35s", fontFamily: "var(--font-cute, Caveat), cursive", fontWeight: 700, fontSize: "1.5em", letterSpacing: "0" }}
          />{" "}
          <Heart size={44} className="inline-block fade-up bob" style={{ animationDelay: "0.5s" }} color="#7a925b" />
        </h1>

        <EditableText
          pathKey="hero.subtitle"
          as="p"
          multiline
          testid="hero-subtitle"
          className="font-hand mt-8 text-xl md:text-2xl max-w-2xl mx-auto fade-up"
          style={{ animationDelay: "0.7s", color: "#3c3c36" }}
        />

        <div className="mt-10 fade-up" style={{ animationDelay: "0.9s" }}>
          <a
            href="#letter"
            data-testid="hero-cta-letter"
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[color:var(--ink)] text-[color:var(--cream)] font-helv hover:translate-y-[-2px] transition-transform"
          >
            <EditableText pathKey="hero.cta_letter" as="span" />
          </a>
          <a
            href="#countdown"
            data-testid="hero-cta-countdown"
            className="inline-flex items-center gap-2 px-7 py-3 ml-3 rounded-full border-2 border-[color:var(--ink)] font-helv hover:bg-[color:var(--sage-200)] transition-colors"
          >
            <EditableText pathKey="hero.cta_countdown" as="span" />
          </a>
        </div>

        <EditableText
          pathKey="hero.signature"
          as="div"
          className="mt-16 font-cute text-xl text-[color:var(--sage-700)] fade-up"
          style={{ animationDelay: "1.1s" }}
        />
      </div>

      {/* drifting ticker */}
      <div className="ticker py-3 border-y-2 border-[color:var(--ink)] bg-[color:var(--sage-200)]">
        <div className="drift font-helv uppercase tracking-widest text-sm flex">
          {Array.from({ length: 6 }).map((_, i) => (
            <EditableText
              key={i}
              pathKey="hero.ticker"
              as="span"
              className="pr-8 shrink-0"
              testid={i === 0 ? "ticker-text" : undefined}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
