import React, { useEffect, useState } from "react";
import Hero from "./Hero";
import Countdown from "./Countdown";
import Letter from "./Letter";
import Coupons from "./Coupons";
import Gifts from "./Gifts";
import PhotoStrips from "./PhotoStrips";
import Reasons from "./Reasons";
import WordSearch from "./WordSearch";
import DistanceMap from "./DistanceMap";
import MusicPlayer from "./MusicPlayer";
import EditBar from "./EditBar";
import FontSettings, { applyFonts } from "./FontSettings";
import EditableText from "./EditableText";
import { useEdit } from "./EditContext";

const Nav = ({ onOpenFonts }) => {
  const { editMode } = useEdit();
  return (
    <nav className="sticky top-0 z-30 bg-[color:var(--cream)]/85 backdrop-blur border-b border-[color:var(--ink)]"
      data-testid="top-nav">
      <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between gap-4">
        <EditableText pathKey="nav.brand" as="div" className="font-helv text-sm tracking-[0.25em]" />
        <div className="hidden md:flex gap-5 font-helv text-xs uppercase tracking-widest">
          <EditableText pathKey="nav.letter" as="a" href="#letter" className="hover:text-[color:var(--sage-700)]" />
          <EditableText pathKey="nav.countdown" as="a" href="#countdown" className="hover:text-[color:var(--sage-700)]" />
          <EditableText pathKey="nav.coupons" as="a" href="#coupons" className="hover:text-[color:var(--sage-700)]" />
          <EditableText pathKey="nav.gifts" as="a" href="#gifts" className="hover:text-[color:var(--sage-700)]" />
          <EditableText pathKey="nav.photos" as="a" href="#photos" className="hover:text-[color:var(--sage-700)]" />
          <EditableText pathKey="nav.reasons" as="a" href="#reasons" className="hover:text-[color:var(--sage-700)]" />
          <EditableText pathKey="nav.wordsearch" as="a" href="#wordsearch" className="hover:text-[color:var(--sage-700)]" />
          <EditableText pathKey="nav.map" as="a" href="#map" className="hover:text-[color:var(--sage-700)]" />
        </div>
        <div className="flex items-center gap-3">
          {editMode && (
            <button onClick={onOpenFonts} data-testid="open-fonts-btn"
              className="px-3 py-1 rounded-full border border-[color:var(--ink)] font-helv text-xs">
              fonts
            </button>
          )}
          <EditableText pathKey="nav.tagline" as="div"
            className="font-cute text-base text-[color:var(--sage-700)] hidden sm:block" />
        </div>
      </div>
    </nav>
  );
};

const Footer = () => (
  <footer className="px-6 py-14 text-center bg-[color:var(--ink)] text-[color:var(--cream)]" data-testid="footer">
    <EditableText pathKey="footer.title" as="div" className="font-cute text-3xl" />
    <EditableText pathKey="footer.subtitle" as="div" className="font-hand mt-2 opacity-80" />
  </footer>
);

export default function BirthdayPage() {
  const { loading, content, editMode } = useEdit();
  const [fontsOpen, setFontsOpen] = useState(false);

  useEffect(() => {
    if (content?.fonts) applyFonts(content.fonts);
  }, [content?.fonts]);

  // Keep browser tab title in sync with the editable site title.
  useEffect(() => {
    const t = content?.texts?.["meta.page_title"];
    if (t) document.title = t;
  }, [content?.texts]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center font-cute text-3xl text-[color:var(--sage-700)]">
        loading something sweet…
      </div>
    );
  }
  return (
    <div data-testid="birthday-page" className="min-h-screen">
      <Nav onOpenFonts={() => setFontsOpen(true)} />
      <Hero />
      <Countdown />
      <Letter />
      <Coupons />
      <Gifts />
      <PhotoStrips />
      <Reasons />
      <WordSearch />
      <DistanceMap />
      <Footer />
      <MusicPlayer />
      <EditBar onOpenFonts={() => setFontsOpen(true)} />
      <FontSettings open={fontsOpen} onClose={() => setFontsOpen(false)} />
      {editMode && (
        <div className="fixed top-20 left-4 z-30 paper-sage px-3 py-2 font-hand text-xs max-w-xs" data-testid="edit-hint">
          ✎ edit mode is on — click any text on the page to rewrite it. press enter or click away to save.
        </div>
      )}
    </div>
  );
}
