"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix default Leaflet icon URLs for Next.js SSR/Webpack bundling
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

export interface GISZone {
  id: string;
  zoneId: string;
  zoneName: string;
  wardId: string;
  wardName: string;
  wardNumber: number;
  latitude: number;
  longitude: number;
  capacity: number;
  occupied: number;
  available: number;
  footfall: string;
  dailyFeeINR: number;
  status: "available" | "moderate" | "high_demand" | "restricted" | "cluster";
  description: string;
}

export interface TMCGISMapContainerProps {
  filteredZones: GISZone[];
  vendors: any[];
  selectedVendorHighlight: string;
  filterWard: string;
  tileLayerType: "street" | "satellite";
  selectedZone: GISZone | null;
  onSelectZone: (zone: GISZone) => void;
  mapControlRef?: React.MutableRefObject<any>;
}

export default function TMCGISMapContainer({
  filteredZones,
  vendors,
  selectedVendorHighlight,
  filterWard,
  tileLayerType,
  selectedZone,
  onSelectZone,
  mapControlRef,
}: TMCGISMapContainerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const wardBoundaryLayerRef = useRef<L.LayerGroup | null>(null);
  const searchMarkerRef = useRef<L.Marker | null>(null);

  // Helper for capacity category color
  const getZoneCapacityCategory = (z: GISZone): "green" | "yellow" | "orange" | "red" => {
    const ratio = z.capacity > 0 ? z.occupied / z.capacity : 0;
    if (z.status === "restricted" || ratio >= 0.95) return "red";
    if (ratio >= 0.8) return "orange";
    if (ratio >= 0.6) return "yellow";
    return "green";
  };

  // 1. Initialize Map Instance once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [8.5241, 76.9366],
      zoom: 13,
      zoomControl: false,
    });

    L.control.zoom({ position: "bottomright" }).addTo(map);

    const streetUrl = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
    const tileLayer = L.tileLayer(streetUrl, {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    tileLayerRef.current = tileLayer;
    layerGroupRef.current = L.layerGroup().addTo(map);
    wardBoundaryLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    // Attach imperative methods to control ref
    if (mapControlRef) {
      mapControlRef.current = {
        flyToNominatim: (lat: number, lon: number, title: string, fullAddress: string, nearestZone: GISZone | null, dist: number) => {
          if (!mapRef.current) return;
          if (searchMarkerRef.current) {
            mapRef.current.removeLayer(searchMarkerRef.current);
          }

          const searchPin = L.marker([lat, lon], {
            icon: L.divIcon({
              className: "nominatim-search-pin",
              html: `<div class="bg-blue-600 text-white font-black px-3 py-1.5 rounded-full shadow-2xl border-2 border-white text-xs flex items-center gap-1.5 animate-bounce">
                <span>📍 ${title}</span>
              </div>`,
              iconSize: [140, 36],
              iconAnchor: [70, 18],
            }),
          }).addTo(mapRef.current);

          const popupContent = `
            <div style="font-family: system-ui, sans-serif; min-width: 260px; padding: 4px;">
              <div style="font-size: 10px; font-weight: 800; color: #2563eb; text-transform: uppercase;">
                OpenStreetMap Geocoded Landmark
              </div>
              <h4 style="margin: 2px 0 4px 0; font-size: 14px; font-weight: 800; color: #0f172a;">
                ${title}
              </h4>
              <div style="font-size: 11px; color: #64748b; margin-bottom: 6px; line-height: 1.3;">
                ${fullAddress}
              </div>
              <div style="font-size: 11px; color: #334155; font-mono: true; margin-bottom: 6px;">
                Coordinates: <strong>${lat.toFixed(4)}° N, ${lon.toFixed(4)}° E</strong>
              </div>
              ${
                nearestZone
                  ? `<div style="background: #f0fdf4; border: 1px solid #bbf7d0; padding: 6px; border-radius: 8px; font-size: 11px;">
                      <div style="font-weight: 800; color: #15803d;">📍 Nearest Vending Zone (${dist.toFixed(2)} km away):</div>
                      <div style="font-weight: 700; color: #0f172a;">${nearestZone.zoneName}</div>
                      <div>Availability: <strong>${nearestZone.available} Slots Open</strong> (${nearestZone.occupied}/${nearestZone.capacity} Stalls)</div>
                    </div>`
                  : ""
              }
            </div>
          `;

          searchPin.bindPopup(popupContent).openPopup();
          searchMarkerRef.current = searchPin;
          mapRef.current.flyTo([lat, lon], 16, { duration: 1.5 });
        },
        locateUser: () => {
          if (!navigator.geolocation || !mapRef.current) return;
          navigator.geolocation.getCurrentPosition(
            (pos) => {
              const { latitude, longitude } = pos.coords;
              L.marker([latitude, longitude], {
                icon: L.divIcon({
                  className: "user-loc-pin",
                  html: `<div class="bg-emerald-500 text-white px-3 py-1 rounded-full shadow-lg border-2 border-white ring-4 ring-emerald-300 font-bold text-xs">
                    📍 Current Location
                  </div>`,
                }),
              })
                .addTo(mapRef.current!)
                .bindPopup(`<b>Your Location</b><br/>${latitude.toFixed(4)}° N, ${longitude.toFixed(4)}° E`)
                .openPopup();
              mapRef.current!.flyTo([latitude, longitude], 15, { duration: 1.2 });
            },
            (err) => {
              alert(`Location Error: ${err.message}`);
            }
          );
        },
        recenterHQ: () => {
          if (mapRef.current) {
            mapRef.current.flyTo([8.5241, 76.9366], 13, { duration: 1.2 });
          }
        },
      };
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // 2. Tile Layer Update (Street vs Satellite)
  useEffect(() => {
    if (!mapRef.current) return;
    if (tileLayerRef.current) {
      mapRef.current.removeLayer(tileLayerRef.current);
    }
    const url =
      tileLayerType === "satellite"
        ? "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
        : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
    tileLayerRef.current = L.tileLayer(url, { maxZoom: 19 }).addTo(mapRef.current);
  }, [tileLayerType]);

  // 3. Ward Circle Highlight Layer & Auto-Zoom
  useEffect(() => {
    if (!mapRef.current || !wardBoundaryLayerRef.current) return;
    wardBoundaryLayerRef.current.clearLayers();

    if (filterWard !== "all") {
      const matchingZone = filteredZones.find((z) => z.wardName.toLowerCase().includes(filterWard.toLowerCase()));
      const lat = matchingZone?.latitude || 8.5241;
      const lng = matchingZone?.longitude || 76.9366;

      L.circle([lat, lng], {
        color: "#2563eb",
        fillColor: "#3b82f6",
        fillOpacity: 0.15,
        radius: 900,
        weight: 3,
        dashArray: "6, 6",
      }).addTo(wardBoundaryLayerRef.current);

      mapRef.current.setView([lat, lng], 14, { animate: true });
    }
  }, [filterWard, filteredZones]);

  // 4. Render Markers for Vending Zones
  useEffect(() => {
    if (!mapRef.current || !layerGroupRef.current) return;
    layerGroupRef.current.clearLayers();

    filteredZones.forEach((zone) => {
      const lat = zone.latitude || 8.5241;
      const lng = zone.longitude || 76.9366;

      const cat = getZoneCapacityCategory(zone);
      let pinColor = "bg-emerald-600 text-white"; // Green
      if (cat === "red") pinColor = "bg-rose-600 text-white"; // Red
      else if (cat === "orange") pinColor = "bg-orange-500 text-white"; // Orange
      else if (cat === "yellow") pinColor = "bg-amber-500 text-slate-950"; // Yellow

      const isHighlightedVendorZone =
        selectedVendorHighlight !== "all" &&
        vendors.some(
          (v) =>
            (v.id === selectedVendorHighlight || v.vendorId === selectedVendorHighlight) &&
            (v.allocatedZoneId === zone.id || v.allocatedZoneId === zone.zoneId)
        );

      const customIcon = L.divIcon({
        className: "custom-leaflet-pin",
        html: `<div class="${pinColor} ${
          isHighlightedVendorZone ? "ring-4 ring-blue-500 scale-125 z-50 animate-bounce" : ""
        } px-2.5 py-1 rounded-full font-bold text-xs shadow-md border-2 border-white flex items-center gap-1 cursor-pointer">
          <span>📍 W-${zone.wardNumber}</span>
          <span>${zone.available} Open</span>
        </div>`,
        iconSize: [90, 32],
        iconAnchor: [45, 16],
      });

      const marker = L.marker([lat, lng], { icon: customIcon }).addTo(layerGroupRef.current!);

      const zoneVendors = vendors.filter(
        (v) => v.allocatedZoneId === zone.id || v.allocatedZoneId === zone.zoneId
      );

      const highlightedVendorObj = vendors.find(
        (v) => v.id === selectedVendorHighlight || v.vendorId === selectedVendorHighlight
      );

      const popupContent = `
        <div style="font-family: system-ui, sans-serif; min-width: 240px; padding: 4px;">
          <div style="font-size: 10px; font-weight: 800; color: #2563eb; text-transform: uppercase;">
            ${zone.wardName} (Ward ${zone.wardNumber})
          </div>
          <h4 style="margin: 2px 0 6px 0; font-size: 14px; font-weight: 800; color: #0f172a;">
            ${zone.zoneName}
          </h4>
          <div style="font-size: 11px; color: #475569; margin-bottom: 4px;">
            Occupancy: <strong>${zone.occupied} / ${zone.capacity} Stalls</strong> (${zone.available} Slots Open)
          </div>
          <div style="font-size: 11px; color: #059669; font-weight: 700; margin-bottom: 6px;">
            Daily Fee: ₹${zone.dailyFeeINR} / day
          </div>
          ${
            highlightedVendorObj && (highlightedVendorObj.allocatedZoneId === zone.id || highlightedVendorObj.allocatedZoneId === zone.zoneId)
              ? `<div style="background: #eff6ff; border: 1px solid #bfdbfe; padding: 6px; border-radius: 8px; font-size: 11px; margin-bottom: 6px;">
                  <div style="font-weight: 800; color: #1e40af;">⭐ Selected Vendor: ${highlightedVendorObj.name}</div>
                  <div>ID: ${highlightedVendorObj.vendorId}</div>
                  <div>Status: <span style="font-weight: 700; color: #047857;">${highlightedVendorObj.permitStatus.toUpperCase()}</span></div>
                  <div>Category: ${highlightedVendorObj.businessCategory}</div>
                  <div>Stall #: ${highlightedVendorObj.allocatedSlotNumber || "Spot Assigned"}</div>
                </div>`
              : ""
          }
          <div style="border-top: 1px solid #e2e8f0; padding-top: 6px; font-size: 11px;">
            <strong>Allocated Spot Holders (${zoneVendors.length}):</strong>
            ${
              zoneVendors.length === 0
                ? '<div style="color: #94a3b8; font-style: italic;">No vendor allocated</div>'
                : zoneVendors
                    .map(
                      (v) =>
                        `<div style="margin-top: 2px; font-weight: 600; color: #1e293b;">• ${v.name} (${v.allocatedSlotNumber || "Assigned"})</div>`
                    )
                    .join("")
            }
          </div>
        </div>
      `;

      marker.bindPopup(popupContent);

      marker.on("click", () => {
        onSelectZone(zone);
      });

      if (isHighlightedVendorZone) {
        mapRef.current!.setView([lat, lng], 15);
        marker.openPopup();
      }
    });
  }, [filteredZones, vendors, selectedVendorHighlight, onSelectZone]);

  return <div ref={containerRef} className="w-full h-[500px] bg-slate-100 relative z-0" />;
}
