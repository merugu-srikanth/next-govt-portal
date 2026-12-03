'use client';

import React from 'react';
import Image from 'next/image';
import { MapPin } from 'lucide-react';

interface IndiaMapGraphicProps {
  className?: string;
}

export default function IndiaMapGraphic({ className = '' }: IndiaMapGraphicProps) {
  return (
    <div className={`relative group w-full max-w-[270px] sm:max-w-[300px] bg-white/95 backdrop-blur-md rounded-2xl p-2.5 sm:p-3 border-2 border-blue-200/90 shadow-md hover:border-blue-400 hover:shadow-xl transition-all duration-300 ${className}`}>
      {/* Background Soft Ambient Glow */}
      <div className="absolute -inset-1 bg-gradient-to-tr from-blue-400/20 via-amber-400/15 to-emerald-400/20 rounded-3xl blur-md opacity-70 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none -z-10" />

      {/* Map Header Ribbon */}
      <div className="flex items-center justify-between mb-2 px-1">
        <span className="text-[11px] font-black text-slate-800 flex items-center gap-1">
          <span className="text-base">🇮🇳</span>
          <span>Bharat States Map</span>
        </span>
        <span className="text-[10px] font-extrabold bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full shadow-2xs">
          28 States • 8 UTs
        </span>
      </div>

      {/* The Uploaded Indian Map Image */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-b from-sky-50 to-blue-50 border border-slate-100 shadow-2xs">
        <Image
          src="/images/india-map-colorful.jpg"
          alt="Illustrated Map of India showing States for Government Job Recruitments"
          width={300}
          height={350}
          className="w-full h-auto object-contain drop-shadow-xs transition-transform duration-500 group-hover:scale-[1.04]"
          priority
        />
        {/* Subtle overlay shine on hover */}
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-white/30 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>

      {/* Map Caption with Location Pin Symbol */}
      <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-600 font-semibold px-1">
        <span className="flex items-center gap-1 text-blue-700 font-bold">
          <MapPin className="w-3.5 h-3.5 text-rose-600 fill-rose-100 animate-bounce" />
          <span>Explore All States Below</span>
        </span>
        <span className="text-[10px] bg-slate-100 text-slate-600 font-bold px-1.5 py-0.5 rounded-md">
          Live Portals
        </span>
      </div>
    </div>
  );
}
