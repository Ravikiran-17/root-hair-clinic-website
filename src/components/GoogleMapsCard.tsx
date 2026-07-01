/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { MapPin, Phone, MessageSquare, Clock, Compass, ExternalLink } from 'lucide-react';
import { CLINIC_LOCATION } from '../data';

export const GoogleMapsCard: React.FC = () => {
  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden shadow-xl grid grid-cols-1 md:grid-cols-12 gap-0" id="location-card">
      {/* Left side: Information (5 cols) */}
      <div className="p-6 md:col-span-5 flex flex-col justify-between space-y-6 bg-neutral-950">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-neutral-900 border border-neutral-800 text-amber-200 text-xs font-semibold">
            <Compass className="w-3.5 h-3.5" />
            <span>Visit Our Clinic</span>
          </div>

          <h4 className="font-serif font-bold text-xl text-amber-200">
            Root Care Unisex Hair Clinic
          </h4>

          {/* Location details */}
          <div className="space-y-4 text-xs text-neutral-300">
            <div className="flex gap-2.5 items-start">
              <MapPin className="w-4 h-4 text-amber-200 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-neutral-100 font-sans">Address Location</p>
                <p className="leading-relaxed text-neutral-400 mt-0.5">
                  {CLINIC_LOCATION.address}
                </p>
                <p className="text-[10px] text-amber-200 font-medium mt-1">
                  📍 Directly opposite Chodavaram Bus Stop & Beside Head Post Office.
                </p>
              </div>
            </div>

            <div className="flex gap-2.5 items-start">
              <Clock className="w-4 h-4 text-amber-200 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-neutral-100 font-sans">Clinic Hours</p>
                <p className="text-neutral-400 mt-0.5">Monday – Sunday: 9:00 AM – 8:00 PM</p>
                <p className="text-[10px] text-neutral-500 italic">Open 7 days a week for treatments</p>
              </div>
            </div>

            <div className="flex gap-2.5 items-start">
              <Phone className="w-4 h-4 text-amber-200 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-neutral-100 font-sans">Call/Inquiries</p>
                <p className="text-neutral-400 mt-0.5">+{CLINIC_LOCATION.phone}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 gap-2 pt-2">
          <a
            href={CLINIC_LOCATION.googleMapsUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-amber-200 hover:bg-white text-neutral-950 rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer"
          >
            <span>Open in Google Maps</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <a
            href={`https://wa.me/${CLINIC_LOCATION.whatsapp}?text=Hi%20Root%20Care,%20I'm%20interested%20in%20your%20hair%20care%20services!`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-[#25D366] hover:bg-[#20ba5a] text-white rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer"
          >
            <MessageSquare className="w-4 h-4 fill-current animate-pulse" />
            <span>Chat on WhatsApp</span>
          </a>
        </div>
      </div>

      {/* Right side: Interactive Visualized Vector Map (7 cols) */}
      <div className="relative md:col-span-7 bg-neutral-900 min-h-[300px] overflow-hidden flex flex-col justify-between border-t md:border-t-0 md:border-l border-neutral-800">
        {/* Mock map visual layout using SVGs */}
        <div className="absolute inset-0 bg-neutral-950">
          {/* Roads network */}
          <svg className="w-full h-full opacity-60" xmlns="http://www.w3.org/2000/svg">
            {/* National highway */}
            <path d="M-10 100 L600 150" stroke="#1c1c1c" strokeWidth="24" fill="none" />
            <path d="M-10 100 L600 150" stroke="#332815" strokeWidth="18" fill="none" />

            {/* Side streets */}
            <path d="M150 -10 L180 400" stroke="#161616" strokeWidth="14" fill="none" />
            <path d="M350 -10 L330 400" stroke="#161616" strokeWidth="16" fill="none" />
            <path d="M20 280 L500 230" stroke="#161616" strokeWidth="12" fill="none" />

            {/* River / canal */}
            <path d="M-20 320 C100 350, 200 290, 600 380" stroke="#141c24" strokeWidth="30" fill="none" />

            {/* Landmark Blocks */}
            {/* Bus Stop Block */}
            <rect x="230" y="80" width="70" height="40" rx="4" fill="#222" opacity="0.8" />
            {/* Head Post Office Block */}
            <rect x="360" y="180" width="90" height="50" rx="4" fill="#222" opacity="0.8" />
            {/* Woodpeta Residential block */}
            <rect x="30" y="20" width="100" height="60" rx="6" fill="#1f1f1f" opacity="0.8" />
            <rect x="40" y="160" width="80" height="80" rx="6" fill="#1f1f1f" opacity="0.8" />
          </svg>

          {/* Markers overlay */}
          {/* Landmark label: Bus Stop */}
          <div className="absolute top-[88px] left-[236px] bg-neutral-900 border border-neutral-800 text-[9px] text-neutral-300 font-bold px-1.5 py-0.5 rounded-sm shadow-xs flex items-center gap-0.5">
            🚍 Chodavaram Bus Stop
          </div>

          {/* Landmark label: Head Post Office */}
          <div className="absolute top-[195px] left-[366px] bg-neutral-900 border border-neutral-800 text-[9px] text-neutral-300 font-bold px-1.5 py-0.5 rounded-sm shadow-xs flex items-center gap-0.5">
            🏣 Head Post Office
          </div>

          {/* Main target marker: Root Care */}
          <div className="absolute top-[110px] left-[175px] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-10 group">
            {/* Pulse effect */}
            <span className="absolute w-12 h-12 rounded-full bg-amber-400/10 animate-ping" />
            <span className="absolute w-6 h-6 rounded-full bg-amber-400/20 animate-pulse" />

            {/* Map Pin Pin icon */}
            <div className="w-9 h-9 bg-amber-200 text-neutral-950 rounded-full flex items-center justify-center border-2 border-neutral-900 shadow-lg relative cursor-pointer">
              <span className="text-sm font-bold">☘</span>
            </div>

            {/* Tooltip Label */}
            <div className="bg-neutral-900 text-amber-200 text-[10px] font-bold px-2 py-1 rounded shadow-md mt-1 border border-neutral-800 whitespace-nowrap">
              ROOT CARE CLINIC
            </div>
          </div>
        </div>

        {/* Tiny top indicator card */}
        <div className="absolute top-3 right-3 bg-neutral-900/90 backdrop-blur-xs px-2.5 py-1 rounded-lg border border-neutral-800 shadow-sm text-[10px] font-medium text-neutral-300 flex items-center gap-1.5 z-20">
          <span className="w-2 h-2 rounded-full bg-amber-400" />
          <span>Woodpeta, Anakapalle District</span>
        </div>
      </div>
    </div>
  );
};
