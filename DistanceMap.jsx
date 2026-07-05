import React, { useEffect, useRef } from "react";
import { useEdit } from "./EditContext";
import EditableText from "./EditableText";

function haversineMi(a, b) {
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 3958.8;
  const dLat = toRad(b[0] - a[0]);
  const dLon = toRad(b[1] - a[1]);
  const lat1 = toRad(a[0]);
  const lat2 = toRad(b[0]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

const escapeHtml = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));

export default function DistanceMap() {
  const { content } = useEdit();
  const mapRef = useRef(null);
  const containerRef = useRef(null);

  const hisEmoji = content?.texts?.["map.his_emoji"] || "🤍";
  const herEmoji = content?.texts?.["map.her_emoji"] || "🌿";

  useEffect(() => {
    if (!content || !window.L || !containerRef.current) return;
    const container = containerRef.current;
    const L = window.L;
    const a = content.his_coords;
    const b = content.her_coords;

    const map = L.map(container, { scrollWheelZoom: false, zoomControl: true }).setView(
      [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
      4
    );
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap",
      maxZoom: 18,
    }).addTo(map);

    const makeIcon = (emoji) =>
      L.divIcon({
        className: "",
        html: `<div style="font-size:32px;line-height:1;text-shadow:0 1px 0 #fff;">${escapeHtml(emoji)}</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

    L.marker(a, { icon: makeIcon(hisEmoji) })
      .addTo(map)
      .bindTooltip(`${content.his_name} — ${content.his_address}`, { permanent: false, direction: "top" });
    L.marker(b, { icon: makeIcon(herEmoji) })
      .addTo(map)
      .bindTooltip(`${content.her_name} — ${content.her_address}`, { permanent: false, direction: "top" });

    L.polyline([a, b], { color: "#161613", weight: 3, dashArray: "8 8" }).addTo(map);
    map.fitBounds([a, b], { padding: [40, 40] });
    mapRef.current = map;

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [content, hisEmoji, herEmoji]);

  if (!content) return null;
  const miles = Math.round(haversineMi(content.his_coords, content.her_coords));

  return (
    <section id="map" data-testid="map-section" className="px-6 py-20 md:py-28 bg-[color:var(--sage-50)]">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <EditableText pathKey="map.eyebrow" as="div" className="font-cute text-2xl text-[color:var(--sage-700)]" />
          <h2 className="font-helv text-4xl md:text-5xl mt-1 tracking-tight">
            <span className="font-cute text-5xl md:text-6xl">{miles.toLocaleString()}</span>{" "}
            <EditableText pathKey="map.unit" as="span" />
          </h2>
        </div>
        <div ref={containerRef} data-testid="leaflet-map" style={{ height: 460, background: "#e6ecdd" }} />
        <div className="grid sm:grid-cols-2 gap-4 mt-6 font-hand text-base text-[color:var(--ink)]/80">
          <div className="paper p-4" data-testid="map-his">
            <div className="flex items-baseline gap-2">
              <EditableText pathKey="map.his_label" as="div" className="font-helv text-xs uppercase tracking-widest text-[color:var(--sage-700)]" />
              <span className="text-xs opacity-50">marker:</span>
              <EditableText pathKey="map.his_emoji" as="span" className="text-xl leading-none" testid="map-his-emoji" />
            </div>
            <div className="mt-1">{content.his_address}</div>
          </div>
          <div className="paper p-4" data-testid="map-her">
            <div className="flex items-baseline gap-2">
              <EditableText pathKey="map.her_label" as="div" className="font-helv text-xs uppercase tracking-widest text-[color:var(--sage-700)]" />
              <span className="text-xs opacity-50">marker:</span>
              <EditableText pathKey="map.her_emoji" as="span" className="text-xl leading-none" testid="map-her-emoji" />
            </div>
            <div className="mt-1">{content.her_address}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
