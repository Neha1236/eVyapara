"use client";

import React, { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import {
  MapPin,
  Search,
  Plus,
  Edit2,
  Maximize2,
  Layers,
  RotateCcw,
  Navigation,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Building2,
  User,
  Tag,
  DollarSign,
  ShieldCheck,
  Clock,
  TrendingUp,
  Loader2,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Modal } from "@/components/ui/Modal";
import { tmcWardsData } from "@/lib/data/tmcData";
import { formatCurrency } from "@/lib/utils";
import type { GISZone } from "@/components/map/TMCGISMapContainer";

// Dynamically import Leaflet Map Component with SSR disabled to eliminate ChunkLoadError
const TMCGISMapContainer = dynamic(
  () => import("@/components/map/TMCGISMapContainer"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[500px] bg-slate-100 flex flex-col items-center justify-center text-slate-500 space-y-2">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        <p className="text-xs font-bold font-mono">Loading TMC OpenStreetMap GIS Engine...</p>
      </div>
    ),
  }
);

interface NominatimResult {
  place_id: number;
  licence: string;
  osm_type: string;
  osm_id: number;
  lat: string;
  lon: string;
  display_name: string;
  class: string;
  type: string;
  importance: number;
  address?: {
    road?: string;
    suburb?: string;
    neighbourhood?: string;
    city_district?: string;
    city?: string;
    state?: string;
    postcode?: string;
  };
}

export default function TMCInteractiveMapPage() {
  const [zones, setZones] = useState<GISZone[]>([]);
  const [vendors, setVendors] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);

  const [selectedZone, setSelectedZone] = useState<GISZone | null>(null);
  const [selectedVendorHighlight, setSelectedVendorHighlight] = useState<string>("all");
  const [filterWard, setFilterWard] = useState("all");
  const [filterCapacityCategory, setFilterCapacityCategory] = useState<string>("all");

  // OpenStreetMap Nominatim Search States
  const [searchTerm, setSearchTerm] = useState("");
  const [nominatimResults, setNominatimResults] = useState<NominatimResult[]>([]);
  const [isSearchingGeocode, setIsSearchingGeocode] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const [tileLayerType, setTileLayerType] = useState<"street" | "satellite">("street");
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Modals
  const [isAddLocationModalOpen, setIsAddLocationModalOpen] = useState(false);
  const [isEditZoneModalOpen, setIsEditZoneModalOpen] = useState(false);
  const [isAllocateModalOpen, setIsAllocateModalOpen] = useState(false);
  const [selectedVendorForAllocation, setSelectedVendorForAllocation] = useState("");

  // Edit Zone Form
  const [editCapacity, setEditCapacity] = useState(100);
  const [editOccupied, setEditOccupied] = useState(50);

  // Add Location Form
  const [newLocName, setNewLocName] = useState("");
  const [newLocWard, setNewLocWard] = useState("Chalai");

  // Map Imperative Control Ref
  const mapControlRef = useRef<any>(null);

  // 1. Fetch map GIS data from Prisma APIs
  const fetchMapData = async () => {
    try {
      const [zRes, vRes, aRes, pRes] = await Promise.all([
        fetch("/api/zones"),
        fetch("/api/vendors"),
        fetch("/api/applications"),
        fetch("/api/payments"),
      ]);
      const zData = await zRes.json();
      const vData = await vRes.json();
      const aData = await aRes.json();
      const pData = await pRes.json();

      if (zData.success && zData.zones?.length > 0) {
        setZones(zData.zones);
        if (!selectedZone) {
          setSelectedZone(zData.zones[0]);
          setEditCapacity(zData.zones[0].capacity);
          setEditOccupied(zData.zones[0].occupied);
        } else {
          const updated = zData.zones.find(
            (z: any) => z.id === selectedZone.id || z.zoneId === selectedZone.zoneId
          );
          if (updated) setSelectedZone(updated);
        }
      }

      if (vData.success && vData.vendors) setVendors(vData.vendors);
      if (aData.success && aData.applications) setApplications(aData.applications);
      if (pData.success && pData.payments) setPayments(pData.payments);
    } catch (e) {
      console.error("Error fetching map GIS data:", e);
    }
  };

  // 2. Real-Time Auto-Polling Subscriptions (Every 3 Seconds)
  useEffect(() => {
    fetchMapData();
    const interval = setInterval(() => {
      fetchMapData();
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // 3. OpenStreetMap Nominatim Live Geocoding Search (Debounced 300ms)
  useEffect(() => {
    if (!searchTerm.trim() || searchTerm.length < 2) {
      setNominatimResults([]);
      setIsSearchingGeocode(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearchingGeocode(true);
      try {
        const query = encodeURIComponent(`${searchTerm} Thiruvananthapuram`);
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?q=${query}&format=json&addressdetails=1&limit=8&viewbox=76.7,8.3,77.2,8.7`
        );
        const data = await res.json();
        if (Array.isArray(data)) {
          setNominatimResults(data);
        }
      } catch (e) {
        console.error("Nominatim Geocoding Error:", e);
      } finally {
        setIsSearchingGeocode(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // 4. Capacity Category Filter Helper
  const getZoneCapacityCategory = (z: GISZone): "green" | "yellow" | "orange" | "red" => {
    const ratio = z.capacity > 0 ? z.occupied / z.capacity : 0;
    if (z.status === "restricted" || ratio >= 0.95) return "red";
    if (ratio >= 0.8) return "orange";
    if (ratio >= 0.6) return "yellow";
    return "green";
  };

  const filteredZones = zones.filter((zone) => {
    const matchesWard = filterWard === "all" || zone.wardName.toLowerCase().includes(filterWard.toLowerCase());
    const zoneCat = getZoneCapacityCategory(zone);
    const matchesCategory = filterCapacityCategory === "all" || zoneCat === filterCapacityCategory;
    return matchesWard && matchesCategory;
  });

  // 5. Haversine Distance Calculation Helper (km)
  const getHaversineDistanceKm = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  // 6. OpenStreetMap Nominatim Geocoding Location Selection Handler
  const handleSelectNominatimLocation = (item: NominatimResult) => {
    const lat = parseFloat(item.lat);
    const lon = parseFloat(item.lon);
    const mainTitle = item.display_name.split(",")[0];

    setSearchTerm(mainTitle);
    setNominatimResults([]);
    setIsSearchFocused(false);

    let nearestZone: GISZone | null = null;
    let minDistance = Infinity;

    zones.forEach((z) => {
      const dist = getHaversineDistanceKm(lat, lon, z.latitude, z.longitude);
      if (dist < minDistance) {
        minDistance = dist;
        nearestZone = z;
      }
    });

    if (nearestZone) {
      const validZone: GISZone = nearestZone;
      setSelectedZone(validZone);
      setEditCapacity(validZone.capacity);
      setEditOccupied(validZone.occupied);
    }

    if (mapControlRef.current?.flyToNominatim) {
      mapControlRef.current.flyToNominatim(lat, lon, mainTitle, item.display_name, nearestZone, minDistance);
    }
  };

  // 7. Browser Geolocation & HQ Recenter
  const handleLocateMe = () => {
    if (mapControlRef.current?.locateUser) {
      mapControlRef.current.locateUser();
    }
  };

  const centerOnTMCHQ = () => {
    if (mapControlRef.current?.recenterHQ) {
      mapControlRef.current.recenterHQ();
    }
  };

  const handleEditZoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedZone) return;
    try {
      const res = await fetch(`/api/zones/${selectedZone.id || selectedZone.zoneId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          capacity: Number(editCapacity),
          occupied: Number(editOccupied),
        }),
      });
      const data = await res.json();
      if (data.success) {
        setIsEditZoneModalOpen(false);
        alert(`Zone "${selectedZone.zoneName}" capacity updated in SQLite!`);
        fetchMapData();
      }
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    }
  };

  const handleAllocateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedZone) return;
    const vendor =
      vendors.find((v) => v.id === selectedVendorForAllocation || v.vendorId === selectedVendorForAllocation) ||
      vendors[0];
    if (!vendor) return;

    if (vendor.permitStatus !== "valid") {
      alert(`Allocation Guard: Vendor "${vendor.name}" permit must be approved prior to spot allocation.`);
      return;
    }

    try {
      const res = await fetch("/api/allocations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vendorId: vendor.id || vendor.vendorId,
          zoneId: selectedZone.id || selectedZone.zoneId,
          allocationScore: 94,
          reasons: ["Allocated directly via Leaflet Municipal OpenStreetMap Real Geocoding GIS"],
        }),
      });
      const data = await res.json();
      if (data.success) {
        setIsAllocateModalOpen(false);
        alert(`Vendor ${vendor.name} allocated to ${selectedZone.zoneName} (${data.allocation.slotNumber})!`);
        fetchMapData();
      }
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    }
  };

  const handleAddLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch("/api/locations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locationName: newLocName,
          wardName: `${newLocWard} (Ward)`,
          latitude: 8.5241,
          longitude: 76.9366,
        }),
      });
      setIsAddLocationModalOpen(false);
      alert(`Location "${newLocName}" added to TMC Landmark Registry.`);
    } catch {
      setIsAddLocationModalOpen(false);
    }
  };

  // Compute live Zone Inspector metrics
  const selectedZoneVendors = selectedZone
    ? vendors.filter((v) => v.allocatedZoneId === selectedZone.id || v.allocatedZoneId === selectedZone.zoneId)
    : [];

  const selectedZoneApplications = selectedZone
    ? applications.filter(
        (a) => a.requestedZoneId === selectedZone.id || a.requestedZoneName === selectedZone.zoneName
      )
    : [];

  const selectedZonePayments = selectedZoneVendors.reduce((acc, v) => acc + (v.annualFeeINR || 0), 0);
  const pendingWaitingListCount = selectedZoneApplications.filter((a) => a.status === "SUBMITTED").length;
  const avgRiskScore =
    selectedZoneVendors.length > 0
      ? (selectedZoneVendors.reduce((acc, v) => acc + (v.riskScore || 15), 0) / selectedZoneVendors.length).toFixed(1)
      : "15.0";
  const complianceScore = Math.max(0, 100 - Number(avgRiskScore)).toFixed(1);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center space-x-2 text-xs font-bold text-blue-600 uppercase tracking-wider">
            <span>GIS Platform</span>
            <span>/</span>
            <span>OpenStreetMap Real Geocoding GIS</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-display mt-0.5">
            Thiruvananthapuram Municipal Real Geocoding GIS Map
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            OpenStreetMap Nominatim real geocoding search, ward bounds, live 3-second database auto-sync, and deep-dive zone inspector.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <Button variant="outline" onClick={() => setIsAddLocationModalOpen(true)} leftIcon={<Plus className="w-4 h-4" />}>
            Add Vending Location
          </Button>
        </div>
      </div>

      {/* 1. Real Geocoding Search & Filters Bar */}
      <Card variant="default" className="p-4 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* OpenStreetMap Nominatim Live Geocoding Search Input */}
          <div className="relative">
            <label className="text-xs font-bold text-slate-700 uppercase mb-1 block flex items-center justify-between">
              <span>OpenStreetMap Geocoding Search</span>
              {isSearchingGeocode && <Loader2 className="w-3.5 h-3.5 text-blue-600 animate-spin" />}
            </label>
            <div className="relative">
              <Input
                placeholder="Search place e.g. Vizhinjam, Kovalam, Sreekaryam, Secretariat..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                leftIcon={<Search className="w-4 h-4 text-blue-600" />}
              />
            </div>

            {/* Dynamic Nominatim Live Results Dropdown */}
            {isSearchFocused && nominatimResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 z-50 bg-white rounded-xl shadow-xl border border-slate-200 mt-1 max-h-56 overflow-y-auto">
                {nominatimResults.map((item) => (
                  <button
                    key={item.place_id}
                    onClick={() => handleSelectNominatimLocation(item)}
                    className="w-full text-left px-3 py-2 text-xs hover:bg-blue-50 border-b border-slate-100 space-y-0.5"
                  >
                    <p className="font-bold text-slate-900 truncate">
                      {item.display_name.split(",")[0]}
                    </p>
                    <p className="text-[10px] text-slate-500 truncate">{item.display_name}</p>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Ward Selection Auto-Zoom Filter */}
          <Select
            label="Ward Selection (Auto-Zoom)"
            value={filterWard}
            onChange={(e) => setFilterWard(e.target.value)}
            options={[
              { label: "All Wards in TMC", value: "all" },
              ...tmcWardsData.map((w) => ({ label: `${w.name} (Ward ${w.wardNumber})`, value: w.name })),
            ]}
          />

          {/* Vendor Highlight Selector */}
          <Select
            label="Select Vendor to Highlight Stall"
            value={selectedVendorHighlight}
            onChange={(e) => setSelectedVendorHighlight(e.target.value)}
            options={[
              { label: "Show All Vendors", value: "all" },
              ...vendors.map((v) => ({ label: `${v.name} (${v.vendorId})`, value: v.id || v.vendorId })),
            ]}
          />
        </div>

        {/* 2. Visual Capacity Legend Filter Buttons */}
        <div className="flex items-center space-x-2 pt-2 border-t border-slate-100 overflow-x-auto">
          <span className="text-xs font-bold text-slate-500 mr-2 flex-shrink-0">Capacity Legend Filter:</span>

          <button
            onClick={() => setFilterCapacityCategory("all")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              filterCapacityCategory === "all"
                ? "bg-slate-900 text-white shadow-xs"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            All Zones ({zones.length})
          </button>

          <button
            onClick={() => setFilterCapacityCategory("green")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
              filterCapacityCategory === "green"
                ? "bg-emerald-700 text-white shadow-xs"
                : "bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            <span>Plenty of Slots (&lt;60% full)</span>
          </button>

          <button
            onClick={() => setFilterCapacityCategory("yellow")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
              filterCapacityCategory === "yellow"
                ? "bg-amber-600 text-white shadow-xs"
                : "bg-amber-50 text-amber-900 border border-amber-300 hover:bg-amber-100"
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
            <span>Nearly Full (60–80%)</span>
          </button>

          <button
            onClick={() => setFilterCapacityCategory("orange")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
              filterCapacityCategory === "orange"
                ? "bg-orange-600 text-white shadow-xs"
                : "bg-orange-50 text-orange-900 border border-orange-300 hover:bg-orange-100"
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500"></span>
            <span>Limited Capacity (80–95%)</span>
          </button>

          <button
            onClick={() => setFilterCapacityCategory("red")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
              filterCapacityCategory === "red"
                ? "bg-rose-700 text-white shadow-xs"
                : "bg-rose-50 text-rose-900 border border-rose-300 hover:bg-rose-100"
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-rose-600"></span>
            <span>Full / Restricted (&ge;95%)</span>
          </button>
        </div>
      </Card>

      {/* Main Map View & Real-Time Zone Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Real Leaflet Map Container with Client-Side Dynamic Rendering */}
        <Card
          variant="default"
          className={`lg:col-span-2 p-0 overflow-hidden relative border-2 border-slate-300 shadow-md ${
            isFullscreen ? "fixed inset-0 z-50 rounded-none border-none" : "min-h-[520px]"
          }`}
        >
          {/* Controls Bar */}
          <div className="bg-slate-900 text-white px-4 py-2.5 flex items-center justify-between text-xs font-mono font-bold z-10 relative">
            <div className="flex items-center space-x-2">
              <MapPin className="w-4 h-4 text-emerald-400" />
              <span>TMC GIS: OpenStreetMap Nominatim Real Geocoding (3s Auto-Sync)</span>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={handleLocateMe}
                className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-emerald-300 rounded-lg border border-slate-700 flex items-center gap-1"
                title="Use Browser Geolocation"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>My Location</span>
              </button>

              <button
                onClick={() => setTileLayerType(tileLayerType === "street" ? "satellite" : "street")}
                className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-amber-300 rounded-lg border border-slate-700 flex items-center gap-1"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{tileLayerType === "street" ? "Satellite" : "Street"}</span>
              </button>

              <button
                onClick={centerOnTMCHQ}
                className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-blue-300 rounded-lg border border-slate-700 flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Recenter HQ</span>
              </button>

              <button
                onClick={() => setIsFullscreen(!isFullscreen)}
                className="p-1 bg-slate-800 hover:bg-slate-700 text-white rounded-lg border border-slate-700"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <TMCGISMapContainer
            filteredZones={filteredZones}
            vendors={vendors}
            selectedVendorHighlight={selectedVendorHighlight}
            filterWard={filterWard}
            tileLayerType={tileLayerType}
            selectedZone={selectedZone}
            onSelectZone={(zone) => {
              setSelectedZone(zone);
              setEditCapacity(zone.capacity);
              setEditOccupied(zone.occupied);
            }}
            mapControlRef={mapControlRef}
          />
        </Card>

        {/* Real-Time Database Zone Inspector & Controls Panel */}
        {selectedZone && (
          <Card variant="blue" className="p-6 space-y-5 border-2 border-blue-300">
            <div className="space-y-2 pb-3 border-b border-blue-200">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-blue-900 uppercase tracking-wider">
                  Live Zone Inspector (Prisma Synced)
                </span>
                <Button variant="ghost" size="sm" onClick={() => setIsEditZoneModalOpen(true)}>
                  <Edit2 className="w-4 h-4 text-blue-700" />
                </Button>
              </div>

              <div>
                <h2 className="text-xl font-black text-slate-900 font-display">
                  {selectedZone.zoneName}
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Ward: <strong className="text-slate-900">{selectedZone.wardName} (Ward {selectedZone.wardNumber})</strong>
                </p>
              </div>
            </div>

            {/* Live Metrics Grid */}
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="p-2.5 bg-white rounded-xl border border-blue-200">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Total Slots</p>
                <p className="text-base font-black text-slate-900 font-display">{selectedZone.capacity}</p>
              </div>

              <div className="p-2.5 bg-white rounded-xl border border-blue-200">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Occupied</p>
                <p className="text-base font-black text-blue-800 font-display">{selectedZone.occupied}</p>
              </div>

              <div className="p-2.5 bg-white rounded-xl border border-blue-200">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Available</p>
                <p className="text-base font-black text-emerald-700 font-display">{selectedZone.available}</p>
              </div>
            </div>

            {/* Advanced Real-Time DB Metrics */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-white rounded-xl border border-blue-200 space-y-1">
                <div className="flex items-center space-x-1 text-slate-500">
                  <TrendingUp className="w-3.5 h-3.5 text-blue-600" />
                  <span className="text-[10px] font-bold uppercase">Revenue Collected</span>
                </div>
                <p className="text-sm font-extrabold text-slate-900">{formatCurrency(selectedZonePayments)}</p>
              </div>

              <div className="p-3 bg-white rounded-xl border border-blue-200 space-y-1">
                <div className="flex items-center space-x-1 text-slate-500">
                  <Clock className="w-3.5 h-3.5 text-amber-600" />
                  <span className="text-[10px] font-bold uppercase">Waiting List</span>
                </div>
                <p className="text-sm font-extrabold text-amber-800">{pendingWaitingListCount} Pending</p>
              </div>

              <div className="p-3 bg-white rounded-xl border border-blue-200 space-y-1">
                <div className="flex items-center space-x-1 text-slate-500">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-[10px] font-bold uppercase">Compliance Score</span>
                </div>
                <p className="text-sm font-extrabold text-emerald-700">{complianceScore}%</p>
              </div>

              <div className="p-3 bg-white rounded-xl border border-blue-200 space-y-1">
                <div className="flex items-center space-x-1 text-slate-500">
                  <DollarSign className="w-3.5 h-3.5 text-slate-600" />
                  <span className="text-[10px] font-bold uppercase">Daily Fee</span>
                </div>
                <p className="text-sm font-extrabold text-slate-900">{formatCurrency(selectedZone.dailyFeeINR)}</p>
              </div>
            </div>

            {/* Allocated Vendors Directory */}
            <div className="space-y-2 pt-2 border-t border-blue-200">
              <div className="flex items-center justify-between text-xs font-bold text-blue-900 uppercase">
                <span>Allocated Vendors ({selectedZoneVendors.length})</span>
                <span className="text-[10px] text-slate-500 font-mono">Last Inspection: 01-Aug-2026</span>
              </div>

              <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
                {selectedZoneVendors.length === 0 ? (
                  <p className="text-xs text-slate-500 italic">No vendors currently allocated to this zone.</p>
                ) : (
                  selectedZoneVendors.map((v) => (
                    <div key={v.id || v.vendorId} className="p-2 bg-white rounded-lg border border-blue-100 text-xs flex items-center justify-between">
                      <div>
                        <p className="font-bold text-slate-900">{v.name}</p>
                        <p className="text-[10px] text-slate-500 font-mono">{v.allocatedSlotNumber || "Assigned Spot"}</p>
                      </div>
                      <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
                        {v.businessCategory}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="pt-2 border-t border-blue-200 flex gap-2">
              <Button
                variant="primary"
                className="flex-1"
                disabled={selectedZone.available === 0}
                onClick={() => setIsAllocateModalOpen(true)}
              >
                Allocate Vendor Here
              </Button>
            </div>
          </Card>
        )}
      </div>

      {/* EDIT ZONE MODAL */}
      <Modal isOpen={isEditZoneModalOpen} onClose={() => setIsEditZoneModalOpen(false)} title="Edit Zone Capacity & Occupancy" maxWidth="md">
        <form onSubmit={handleEditZoneSubmit} className="space-y-4">
          <Input label="Total Capacity (Slots)" type="number" value={editCapacity} onChange={(e) => setEditCapacity(Number(e.target.value))} />
          <Input label="Occupied Slots" type="number" value={editOccupied} onChange={(e) => setEditOccupied(Number(e.target.value))} />
          <div className="pt-4 flex justify-end space-x-3 border-t border-slate-100">
            <Button variant="outline" onClick={() => setIsEditZoneModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Save Capacity</Button>
          </div>
        </form>
      </Modal>

      {/* ALLOCATE VENDOR MODAL */}
      <Modal isOpen={isAllocateModalOpen} onClose={() => setIsAllocateModalOpen(false)} title={`Allocate Vendor to ${selectedZone?.zoneName}`} maxWidth="md">
        <form onSubmit={handleAllocateSubmit} className="space-y-4">
          <Select
            label="Select Approved Vendor"
            value={selectedVendorForAllocation}
            onChange={(e) => setSelectedVendorForAllocation(e.target.value)}
            options={vendors.map((v) => ({ label: `${v.name} (${v.businessCategory})`, value: v.id || v.vendorId }))}
          />
          <div className="pt-4 flex justify-end space-x-3 border-t border-slate-100">
            <Button variant="outline" onClick={() => setIsAllocateModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Confirm Spot Allocation</Button>
          </div>
        </form>
      </Modal>

      {/* ADD LOCATION MODAL */}
      <Modal isOpen={isAddLocationModalOpen} onClose={() => setIsAddLocationModalOpen(false)} title="Add New TMC Vending Landmark" maxWidth="md">
        <form onSubmit={handleAddLocation} className="space-y-4">
          <Input label="Landmark Name" placeholder="e.g. Statue Junction Square" value={newLocName} onChange={(e) => setNewLocName(e.target.value)} />
          <Select
            label="Ward"
            value={newLocWard}
            onChange={(e) => setNewLocWard(e.target.value)}
            options={tmcWardsData.map((w) => ({ label: `${w.name} (Ward ${w.wardNumber})`, value: w.name }))}
          />
          <div className="pt-4 flex justify-end space-x-3 border-t border-slate-100">
            <Button variant="outline" onClick={() => setIsAddLocationModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Add Landmark</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
