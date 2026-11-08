'use client';

import React, { useEffect, useState, useRef } from 'react';

// ==========================================
// 1. POTATO CHIPS PACKET COMPONENT
// ==========================================
function ChipsPacket() {
  return (
    <div className="relative w-44 h-56 select-none filter drop-shadow-[0_20px_25px_rgba(4,120,87,0.22)]">
      {/* 3D Foil Bag Container */}
      <svg
        viewBox="0 0 180 230"
        className="w-full h-full overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Main Foil Gradient */}
          <linearGradient id="chipsBg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#047857" />
            <stop offset="35%" stopColor="#059669" />
            <stop offset="70%" stopColor="#0f766e" />
            <stop offset="100%" stopColor="#064e3b" />
          </linearGradient>

          {/* Pillow Puff Specular Foil Sheen */}
          <linearGradient id="chipsSpecular" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.05)" />
            <stop offset="25%" stopColor="rgba(255,255,255,0.4)" />
            <stop offset="45%" stopColor="rgba(255,255,255,0.08)" />
            <stop offset="80%" stopColor="rgba(255,255,255,0.25)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.3)" />
          </linearGradient>

          {/* Foil Crimp Gradient */}
          <linearGradient id="crimpGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#d1fae5" />
            <stop offset="50%" stopColor="#6ee7b7" />
            <stop offset="100%" stopColor="#065f46" />
          </linearGradient>

          {/* Potato Chip Golden Gradient */}
          <radialGradient id="chipGolden" cx="45%" cy="40%" r="55%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="60%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#d97706" />
          </radialGradient>
        </defs>

        {/* Top Crimped Foil Seal */}
        <path
          d="M 12 12 Q 90 8 168 12 L 168 24 Q 90 20 12 24 Z"
          fill="url(#crimpGrad)"
          stroke="#047857"
          strokeWidth="1"
        />
        {/* Crimp Texture Grooves */}
        <path
          d="M 20 13 L 20 23 M 35 13 L 35 23 M 50 12 L 50 22 M 65 11 L 65 21 M 80 10 L 80 20 M 95 10 L 95 20 M 110 11 L 110 21 M 125 12 L 125 22 M 140 13 L 140 23 M 155 13 L 155 23"
          stroke="#065f46"
          strokeWidth="1.2"
          opacity="0.6"
        />

        {/* Main Puffed Bag Body with 3D Bezier Curves */}
        <path
          d="M 12 22 
             C 0 70, 0 160, 12 208 
             Q 90 216 168 208 
             C 180 160, 180 70, 168 22 
             Q 90 16 12 22 Z"
          fill="url(#chipsBg)"
        />

        {/* Foil Gloss Lighting Layer */}
        <path
          d="M 12 22 
             C 0 70, 0 160, 12 208 
             Q 90 216 168 208 
             C 180 160, 180 70, 168 22 
             Q 90 16 12 22 Z"
          fill="url(#chipsSpecular)"
        />

        {/* Bottom Crimped Foil Seal */}
        <path
          d="M 12 206 Q 90 214 168 206 L 168 218 Q 90 226 12 218 Z"
          fill="url(#crimpGrad)"
          stroke="#047857"
          strokeWidth="1"
        />
        <path
          d="M 20 208 L 20 217 M 40 209 L 40 218 M 60 210 L 60 219 M 80 211 L 80 220 M 100 211 L 100 220 M 120 210 L 120 219 M 140 209 L 140 218 M 160 208 L 160 217"
          stroke="#065f46"
          strokeWidth="1.2"
          opacity="0.6"
        />

        {/* Brand Banner Oval */}
        <ellipse cx="90" cy="74" rx="56" ry="26" fill="#fef3c7" stroke="#b45309" strokeWidth="1.5" />
        <ellipse cx="90" cy="74" rx="52" ry="22" fill="#fffbeb" />

        {/* Text Details */}
        <text x="90" y="70" textAnchor="middle" fontSize="13" fontWeight="900" fill="#92400e" letterSpacing="1">
          CRISP-O
        </text>
        <text x="90" y="83" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#047857" letterSpacing="0.5">
          CLASSIC POTATO CHIPS
        </text>

        {/* FSSAI Green Veg Dot Symbol */}
        <rect x="24" y="36" width="14" height="14" fill="#ffffff" stroke="#16a34a" strokeWidth="1.5" rx="2" />
        <circle cx="31" cy="43" r="4.2" fill="#16a34a" />

        {/* Crisp Golden Potato Chip Visual */}
        <g transform="translate(62, 114) rotate(-8)">
          <path
            d="M 10 25 C 2 10, 24 0, 42 6 C 58 12, 60 32, 46 44 C 30 54, 18 40, 10 25 Z"
            fill="url(#chipGolden)"
            filter="drop-shadow(2px 6px 4px rgba(0,0,0,0.35))"
          />
          {/* Chip texture bubbles */}
          <circle cx="28" cy="18" r="1.5" fill="#fef08a" opacity="0.8" />
          <circle cx="36" cy="28" r="2" fill="#b45309" opacity="0.3" />
          <circle cx="22" cy="30" r="1.2" fill="#fef08a" opacity="0.7" />
        </g>

        {/* Second Chip in background */}
        <g transform="translate(42, 136) rotate(16) scale(0.75)">
          <path
            d="M 10 25 C 2 10, 24 0, 42 6 C 58 12, 60 32, 46 44 C 30 54, 18 40, 10 25 Z"
            fill="url(#chipGolden)"
            filter="drop-shadow(2px 4px 3px rgba(0,0,0,0.25))"
          />
        </g>

        {/* Transparency Scan Pill Badge */}
        <g transform="translate(45, 178)">
          <rect width="90" height="18" rx="9" fill="rgba(6, 78, 59, 0.85)" stroke="#34d399" strokeWidth="0.8" />
          <text x="45" y="12" textAnchor="middle" fontSize="7" fontWeight="800" fill="#a7f3d0" letterSpacing="0.4">
            PALM OIL AUDIT • FSSAI
          </text>
        </g>
      </svg>
    </div>
  );
}

// ==========================================
// 2. OREO / CHOCO SANDWICH BISCUIT PACKET
// ==========================================
function OreoPacket() {
  return (
    <div className="relative w-48 h-32 select-none filter drop-shadow-[0_16px_22px_rgba(2,132,199,0.25)]">
      <svg
        viewBox="0 0 210 140"
        className="w-full h-full overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="oreoFoil" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0369a1" />
            <stop offset="35%" stopColor="#0284c7" />
            <stop offset="55%" stopColor="#38bdf8" />
            <stop offset="75%" stopColor="#0284c7" />
            <stop offset="100%" stopColor="#0c4a6e" />
          </linearGradient>
          <linearGradient id="cookieDark" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#292524" />
            <stop offset="50%" stopColor="#1c1917" />
            <stop offset="100%" stopColor="#0c0a09" />
          </linearGradient>
        </defs>

        {/* Cylindrical Wrap Body */}
        <rect x="24" y="24" width="162" height="92" rx="14" fill="url(#oreoFoil)" stroke="#0284c7" strokeWidth="1" />

        {/* Specular Light Reflection Band */}
        <rect x="24" y="38" width="162" height="16" fill="rgba(255,255,255,0.22)" />
        <rect x="24" y="86" width="162" height="8" fill="rgba(0,0,0,0.18)" />

        {/* Left Crimped Fold End */}
        <path
          d="M 24 24 L 12 36 L 12 104 L 24 116 Z"
          fill="#0284c7"
          stroke="#0369a1"
          strokeWidth="1"
        />
        <line x1="16" y1="38" x2="16" y2="102" stroke="#bae6fd" strokeWidth="1" strokeDasharray="3 2" />

        {/* Right Crimped Fold End */}
        <path
          d="M 186 24 L 198 36 L 198 104 L 186 116 Z"
          fill="#0284c7"
          stroke="#0369a1"
          strokeWidth="1"
        />
        <line x1="194" y1="38" x2="194" y2="102" stroke="#bae6fd" strokeWidth="1" strokeDasharray="3 2" />

        {/* FSSAI Veg Symbol */}
        <rect x="34" y="32" width="11" height="11" fill="#ffffff" stroke="#16a34a" strokeWidth="1.2" rx="2" />
        <circle cx="39.5" cy="37.5" r="3.2" fill="#16a34a" />

        {/* 3D Embossed Sandwich Cookie Artwork */}
        <g transform="translate(136, 70)">
          {/* Back Cookie Shadow */}
          <circle cx="0" cy="0" r="28" fill="#0c0a09" />
          {/* White Cream Filling Layer */}
          <ellipse cx="2" cy="1" rx="27" ry="26" fill="#f8fafc" />
          {/* Front Cookie */}
          <circle cx="-3" cy="-1" r="26" fill="url(#cookieDark)" stroke="#44403c" strokeWidth="1.5" />
          {/* Ornate Cookie Tread Texture */}
          <circle cx="-3" cy="-1" r="21" stroke="#57534e" strokeWidth="1" strokeDasharray="4 3" fill="none" />
          <circle cx="-3" cy="-1" r="14" stroke="#57534e" strokeWidth="1.2" fill="none" />
          <text x="-3" y="2" textAnchor="middle" fontSize="6.5" fontWeight="900" fill="#a8a29e" letterSpacing="0.8">
            CREME
          </text>
        </g>

        {/* Brand Typography */}
        <g transform="translate(42, 60)">
          {/* Brand Backdrop Glow */}
          <ellipse cx="44" cy="10" rx="42" ry="16" fill="#ffffff" opacity="0.95" />
          <text x="44" y="16" textAnchor="middle" fontSize="18" fontWeight="900" fill="#0284c7" letterSpacing="1.2">
            OREO
          </text>
          <text x="44" y="29" textAnchor="middle" fontSize="6" fontWeight="800" fill="#0c4a6e" letterSpacing="0.8">
            CHOCO CREME SANDWICH
          </text>
        </g>

        {/* Nutritional Watch Flag */}
        <rect x="36" y="98" width="76" height="13" rx="4" fill="rgba(15,23,42,0.65)" />
        <text x="74" y="107" textAnchor="middle" fontSize="6.2" fontWeight="700" fill="#fed7aa">
          SUGAR DENSITY: ~38g / 100g
        </text>
      </svg>
    </div>
  );
}

// ==========================================
// 3. MAGGI 2-MIN MASALA NOODLES PACKET
// ==========================================
function MaggiPacket() {
  return (
    <div className="relative w-44 h-52 select-none filter drop-shadow-[0_18px_24px_rgba(234,179,8,0.28)]">
      <svg
        viewBox="0 0 180 220"
        className="w-full h-full overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="maggiYellow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="40%" stopColor="#eab308" />
            <stop offset="100%" stopColor="#ca8a04" />
          </linearGradient>
          <linearGradient id="maggiRed" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#dc2626" />
            <stop offset="100%" stopColor="#b91c1c" />
          </linearGradient>
          <linearGradient id="maggiGloss" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(255,255,255,0)" />
            <stop offset="30%" stopColor="rgba(255,255,255,0.45)" />
            <stop offset="50%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
        </defs>

        {/* Top Crimped Seal */}
        <path d="M 14 10 L 166 10 L 166 20 L 14 20 Z" fill="#ca8a04" stroke="#a16207" strokeWidth="1" />
        <path
          d="M 22 10 L 22 20 M 42 10 L 42 20 M 62 10 L 62 20 M 82 10 L 82 20 M 102 10 L 102 20 M 122 10 L 122 20 M 142 10 L 142 20 M 158 10 L 158 20"
          stroke="#713f12"
          strokeWidth="1.2"
        />

        {/* Main Pouch Shape */}
        <path
          d="M 14 20 
             C 4 70, 4 150, 14 198 
             L 166 198 
             C 176 150, 176 70, 166 20 Z"
          fill="url(#maggiYellow)"
        />

        {/* Diagonal Specular Sheen */}
        <path
          d="M 14 20 
             C 4 70, 4 150, 14 198 
             L 166 198 
             C 176 150, 176 70, 166 20 Z"
          fill="url(#maggiGloss)"
        />

        {/* Bottom Crimped Seal */}
        <path d="M 14 198 L 166 198 L 166 208 L 14 208 Z" fill="#ca8a04" stroke="#a16207" strokeWidth="1" />

        {/* Red Brand Header Banner */}
        <path d="M 10 28 Q 90 22 170 28 L 168 76 Q 90 70 12 76 Z" fill="url(#maggiRed)" />

        {/* Red Brand Text & Badge */}
        <g transform="translate(90, 52)">
          <ellipse cx="0" cy="0" rx="44" ry="16" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.5" />
          <text x="0" y="6" textAnchor="middle" fontSize="17" fontWeight="900" fill="#dc2626" fontStyle="italic" letterSpacing="0.5">
            Maggi
          </text>
        </g>

        {/* 2-Minute Subhead Badge */}
        <rect x="22" y="82" width="60" height="15" rx="4" fill="#dc2626" />
        <text x="52" y="93" textAnchor="middle" fontSize="8" fontWeight="800" fill="#fef08a">
          2-MINUTE
        </text>

        {/* Masala Badge */}
        <text x="90" y="94" fontSize="11" fontWeight="900" fill="#713f12">
          MASALA
        </text>

        {/* FSSAI Green Veg Dot Symbol */}
        <rect x="146" y="82" width="12" height="12" fill="#ffffff" stroke="#16a34a" strokeWidth="1.2" rx="2" />
        <circle cx="152" cy="88" r="3.5" fill="#16a34a" />

        {/* Noodle Bowl Vector Graphic */}
        <g transform="translate(90, 142)">
          {/* Red Ceramic Bowl */}
          <path d="M -46 -4 C -46 26, 46 26, 46 -4 Z" fill="#b91c1c" stroke="#991b1b" strokeWidth="1.5" />
          {/* Bowl Rim */}
          <ellipse cx="0" cy="-4" rx="46" ry="10" fill="#dc2626" />
          {/* Steaming Noodles Top */}
          <ellipse cx="0" cy="-5" rx="42" ry="8" fill="#fde047" />
          {/* Curly Noodles Strands */}
          <path
            d="M -30 -6 Q -22 -14 -14 -6 Q -6 -14 2 -6 Q 10 -14 18 -6 Q 26 -14 34 -6"
            stroke="#ca8a04"
            strokeWidth="2.2"
            fill="none"
          />
          <path
            d="M -26 -2 Q -18 -9 -10 -2 Q -2 -9 6 -2 Q 14 -9 22 -2"
            stroke="#eab308"
            strokeWidth="2"
            fill="none"
          />
          {/* Green Peas / Veg Accents */}
          <circle cx="-16" cy="-4" r="2.2" fill="#22c55e" />
          <circle cx="12" cy="-6" r="2.5" fill="#22c55e" />
          <circle cx="2" cy="-2" r="2" fill="#ef4444" />
        </g>

        {/* Sodium Alert Bar */}
        <g transform="translate(35, 172)">
          <rect width="110" height="16" rx="8" fill="#1e293b" stroke="#f87171" strokeWidth="0.8" />
          <text x="55" y="11" textAnchor="middle" fontSize="6.5" fontWeight="800" fill="#fca5a5">
            HIGH SODIUM: ~1120mg / 100g
          </text>
        </g>
      </svg>
    </div>
  );
}

// ==========================================
// 4. JUICE CARTON (TETRA PAK 3D STYLE)
// ==========================================
function JuiceCarton() {
  return (
    <div className="relative w-40 h-60 select-none filter drop-shadow-[0_22px_26px_rgba(5,150,105,0.22)]">
      <svg
        viewBox="0 0 160 240"
        className="w-full h-full overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Front Face Gradient */}
          <linearGradient id="juiceFront" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#047857" />
            <stop offset="45%" stopColor="#059669" />
            <stop offset="75%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#047857" />
          </linearGradient>

          {/* Shaded Perspective Side Face Gradient */}
          <linearGradient id="juiceSide" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#064e3b" />
            <stop offset="100%" stopColor="#022c22" />
          </linearGradient>

          {/* Top Gable Slanted Face */}
          <linearGradient id="juiceTop" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
        </defs>

        {/* 3D Top Gable Slope (Side) */}
        <polygon points="112,42 144,28 144,48 112,64" fill="#044e39" />

        {/* 3D Top Gable Slope (Front) */}
        <polygon points="20,64 112,64 112,42 20,42" fill="url(#juiceTop)" stroke="#059669" strokeWidth="0.5" />

        {/* White Screw Cap with Ridge */}
        <ellipse cx="66" cy="40" rx="14" ry="7" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
        <ellipse cx="66" cy="37" rx="12" ry="5" fill="#ffffff" />
        <path d="M 54 40 L 54 44 Q 66 48 78 44 L 78 40 Z" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="0.5" />

        {/* 3D Shaded Side Perspective Panel */}
        <polygon points="112,64 144,48 144,204 112,224" fill="url(#juiceSide)" />

        {/* Side Panel Subtle Nutrition Facts Grid */}
        <g opacity="0.6">
          <line x1="118" y1="80" x2="138" y2="70" stroke="#a7f3d0" strokeWidth="0.8" />
          <line x1="118" y1="92" x2="138" y2="82" stroke="#a7f3d0" strokeWidth="0.8" />
          <line x1="118" y1="104" x2="138" y2="94" stroke="#a7f3d0" strokeWidth="0.8" />
          <line x1="118" y1="116" x2="138" y2="106" stroke="#a7f3d0" strokeWidth="0.8" />
        </g>

        {/* Front Face Panel */}
        <polygon points="20,64 112,64 112,224 20,224" fill="url(#juiceFront)" stroke="#047857" strokeWidth="1" />

        {/* Front Gloss Highlight Stripe */}
        <polygon points="26,64 42,64 42,224 26,224" fill="rgba(255,255,255,0.18)" />

        {/* Brand Banner */}
        <g transform="translate(66, 92)">
          <rect x="-38" y="-14" width="76" height="24" rx="4" fill="#ffffff" />
          <text x="0" y="3" textAnchor="middle" fontSize="12" fontWeight="900" fill="#065f46" letterSpacing="0.8">
            NUTRIPURE
          </text>
          <text x="0" y="18" textAnchor="middle" fontSize="7" fontWeight="700" fill="#f97316" letterSpacing="0.5">
            100% VALENCIA ORANGE
          </text>
        </g>

        {/* Orange Slice Graphic */}
        <g transform="translate(66, 150)">
          {/* Outer Rind */}
          <circle cx="0" cy="0" r="26" fill="#f97316" stroke="#ea580c" strokeWidth="1.5" />
          {/* White Pith */}
          <circle cx="0" cy="0" r="23" fill="#ffedd5" />
          {/* Segments */}
          <circle cx="0" cy="0" r="20" fill="#fb923c" />
          <path d="M 0 -20 L 0 20 M -20 0 L 20 0 M -14 -14 L 14 14 M -14 14 L 14 -14" stroke="#ffedd5" strokeWidth="1.5" />
          {/* Fresh Dew Drops */}
          <circle cx="-10" cy="-6" r="2" fill="#ffffff" opacity="0.8" />
        </g>

        {/* Green Veg Icon */}
        <rect x="28" y="72" width="10" height="10" fill="#ffffff" stroke="#16a34a" strokeWidth="1" rx="1.5" />
        <circle cx="33" cy="77" r="2.8" fill="#16a34a" />

        {/* Scan Pill */}
        <rect x="28" y="196" width="76" height="16" rx="4" fill="rgba(6,78,59,0.9)" stroke="#6ee7b7" strokeWidth="0.8" />
        <text x="66" y="207" textAnchor="middle" fontSize="6.5" fontWeight="800" fill="#a7f3d0">
          RECONSTITUTED JUICE AUDIT
        </text>
      </svg>
    </div>
  );
}

// ==========================================
// 5. CEREAL BOX (3D PERSPECTIVE BOX)
// ==========================================
function CerealBox() {
  return (
    <div className="relative w-48 h-64 select-none filter drop-shadow-[0_24px_28px_rgba(180,83,9,0.25)]">
      <svg
        viewBox="0 0 190 250"
        className="w-full h-full overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Front Face Gradient */}
          <linearGradient id="cerealFront" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fffbeb" />
            <stop offset="40%" stopColor="#fef3c7" />
            <stop offset="100%" stopColor="#fed7aa" />
          </linearGradient>

          {/* Spine Side Shaded Gradient */}
          <linearGradient id="cerealSide" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#b45309" />
            <stop offset="100%" stopColor="#78350f" />
          </linearGradient>

          {/* Top Flap Gradient */}
          <linearGradient id="cerealTop" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fef9c3" />
            <stop offset="100%" stopColor="#fde047" />
          </linearGradient>
        </defs>

        {/* 3D Top Flap Face */}
        <polygon points="34,40 148,40 178,18 64,18" fill="url(#cerealTop)" stroke="#ca8a04" strokeWidth="0.8" />
        {/* Top fold line */}
        <line x1="64" y1="18" x2="178" y2="18" stroke="#a16207" strokeWidth="0.5" />

        {/* 3D Shaded Right Spine Panel */}
        <polygon points="148,40 178,18 178,198 148,226" fill="url(#cerealSide)" stroke="#78350f" strokeWidth="0.8" />

        {/* Side Panel Nutrition Facts Details */}
        <g transform="translate(152, 60)" opacity="0.85">
          <text x="12" y="0" textAnchor="middle" fontSize="5.5" fontWeight="900" fill="#fef3c7" letterSpacing="0.5">
            NUTRITION
          </text>
          <line x1="2" y1="4" x2="22" y2="4" stroke="#fde68a" strokeWidth="0.8" />
          <text x="2" y="14" fontSize="4.5" fill="#fed7aa">Energy 380k</text>
          <text x="2" y="24" fontSize="4.5" fill="#fed7aa">Sugar 18g</text>
          <text x="2" y="34" fontSize="4.5" fill="#fed7aa">Fiber 8.5g</text>
          <text x="2" y="44" fontSize="4.5" fill="#fed7aa">Sodium 310m</text>
          {/* Mini Barcode on side */}
          <rect x="3" y="60" width="18" height="24" fill="#ffffff" />
          <path d="M 5 62 L 5 82 M 7 62 L 7 82 M 9 62 L 9 82 M 13 62 L 13 82 M 17 62 L 17 82" stroke="#000000" strokeWidth="1" />
        </g>

        {/* Front Face Panel */}
        <polygon points="34,40 148,40 148,226 34,226" fill="url(#cerealFront)" stroke="#d97706" strokeWidth="1" />

        {/* Emerald Header Accent */}
        <polygon points="34,40 148,40 148,78 34,78" fill="#047857" />

        {/* Top Header Text */}
        <text x="91" y="62" textAnchor="middle" fontSize="13" fontWeight="900" fill="#ffffff" letterSpacing="1.5">
          GRAIN-RICH
        </text>
        <text x="91" y="72" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="#a7f3d0" letterSpacing="0.8">
          WHOLE WHEAT CRUNCH FLAKES
        </text>

        {/* FSSAI Veg Symbol */}
        <rect x="42" y="86" width="12" height="12" fill="#ffffff" stroke="#16a34a" strokeWidth="1.2" rx="2" />
        <circle cx="48" cy="92" r="3.5" fill="#16a34a" />

        {/* Cereal Bowl Graphic */}
        <g transform="translate(91, 150)">
          {/* Ceramic Bowl */}
          <ellipse cx="0" cy="18" rx="42" ry="16" fill="#0284c7" stroke="#0369a1" strokeWidth="1.5" />
          {/* Milk Surface */}
          <ellipse cx="0" cy="14" rx="38" ry="12" fill="#ffffff" />
          {/* Golden Flakes floating */}
          <ellipse cx="-16" cy="12" rx="8" ry="4" fill="#f59e0b" transform="rotate(-15 -16 12)" />
          <ellipse cx="8" cy="10" rx="9" ry="4.5" fill="#f59e0b" transform="rotate(20 8 10)" />
          <ellipse cx="-4" cy="15" rx="7" ry="3.5" fill="#d97706" />
          <ellipse cx="20" cy="14" rx="8" ry="4" fill="#f59e0b" transform="rotate(-10 20 14)" />
          {/* Honey Splash Arc */}
          <path d="M -24 -6 Q 0 -18 24 -4" stroke="#d97706" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </g>

        {/* High Fiber / Low Sugar Reality Check Pill */}
        <rect x="44" y="196" width="94" height="18" rx="6" fill="#0f172a" />
        <text x="91" y="208" textAnchor="middle" fontSize="7" fontWeight="800" fill="#38bdf8">
          MAIDA VS ATTA AUDIT
        </text>
      </svg>
    </div>
  );
}

// ==========================================
// MAIN FLOATING HERO PRODUCTS ORCHESTRATOR
// ==========================================
export default function FloatingFoodProducts() {
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Mouse movement listener with smooth dampening
    let rafId: number;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      const { innerWidth, innerHeight } = window;
      // Normalized between -1 and 1
      targetX = (e.clientX / innerWidth - 0.5) * 2;
      targetY = (e.clientY / innerHeight - 0.5) * 2;
    };

    const animateLoop = () => {
      // Linear interpolation (lerp) for fluid motion
      currentX += (targetX - currentX) * 0.05;
      currentY += (targetY - currentY) * 0.05;

      setMouseOffset({
        x: Math.round(currentX * 100) / 100,
        y: Math.round(currentY * 100) / 100,
      });

      rafId = requestAnimationFrame(animateLoop);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    rafId = requestAnimationFrame(animateLoop);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="hero-food-container absolute inset-0 overflow-hidden pointer-events-none select-none"
      style={{ perspective: '1200px' }}
      aria-hidden="true"
    >
      <style jsx>{`
        @keyframes entrance-fade {
          from {
            opacity: 0;
            transform: scale(0.96);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        .hero-food-container {
          animation: entrance-fade 1s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }

        /* =====================================
           KEYFRAME FLOATING ANIMATIONS
           ===================================== */
        @keyframes float-chips {
          0%, 100% {
            transform: translate3d(0, 0, 0) rotate(-7deg) scale(0.92);
          }
          50% {
            transform: translate3d(0, -18px, 20px) rotate(-3deg) scale(0.95);
          }
        }

        @keyframes float-oreo {
          0%, 100% {
            transform: translate3d(0, 0, 0) rotate(9deg) scale(0.88);
          }
          50% {
            transform: translate3d(-10px, -22px, 30px) rotate(14deg) scale(0.92);
          }
        }

        @keyframes float-maggi {
          0%, 100% {
            transform: translate3d(0, 0, 0) rotate(8deg) scale(0.9);
          }
          50% {
            transform: translate3d(6px, -20px, 15px) rotate(4deg) scale(0.94);
          }
        }

        @keyframes float-juice {
          0%, 100% {
            transform: translate3d(0, 0, 0) rotate(-10deg) scale(0.85);
          }
          50% {
            transform: translate3d(8px, -16px, 25px) rotate(-6deg) scale(0.89);
          }
        }

        @keyframes float-cereal {
          0%, 100% {
            transform: translate3d(0, 0, 0) rotate(6deg) scale(0.88);
          }
          50% {
            transform: translate3d(-8px, -24px, 35px) rotate(11deg) scale(0.92);
          }
        }

        /* Pulsing Soft Shadows */
        @keyframes shadow-pulse {
          0%, 100% {
            transform: scale(0.85);
            opacity: 0.25;
          }
          50% {
            transform: scale(1.1);
            opacity: 0.45;
          }
        }

        .anim-chips {
          animation: float-chips 8.5s ease-in-out infinite;
        }
        .anim-oreo {
          animation: float-oreo 9.2s ease-in-out infinite;
          animation-delay: -2s;
        }
        .anim-maggi {
          animation: float-maggi 7.8s ease-in-out infinite;
          animation-delay: -3.5s;
        }
        .anim-juice {
          animation: float-juice 8.9s ease-in-out infinite;
          animation-delay: -1.2s;
        }
        .anim-cereal {
          animation: float-cereal 9.6s ease-in-out infinite;
          animation-delay: -4s;
        }

        .anim-shadow {
          animation: shadow-pulse 8s ease-in-out infinite;
        }

        /* Accessibility: respect user prefers-reduced-motion */
        @media (prefers-reduced-motion: reduce) {
          .anim-chips,
          .anim-oreo,
          .anim-maggi,
          .anim-juice,
          .anim-cereal,
          .anim-shadow {
            animation: none !important;
            transform: none !important;
          }
        }
      `}</style>

      {/* ========================================================
          ITEM 1: JUICE CARTON (Top Left)
          ======================================================== */}
      <div
        className="absolute hidden md:block"
        style={{
          top: '8%',
          left: '2%',
          transform: `translate3d(${mouseOffset.x * -18}px, ${mouseOffset.y * -14}px, 0)`,
          transition: 'transform 0.15s ease-out',
          zIndex: 1,
        }}
      >
        <div className="anim-juice relative">
          <JuiceCarton />
          {/* Floor Shadow */}
          <div
            className="anim-shadow mx-auto w-32 h-6 rounded-full bg-emerald-950/20 blur-md mt-2"
            style={{ animationDelay: '-1.2s' }}
          />
        </div>
      </div>

      {/* ========================================================
          ITEM 2: POTATO CHIPS PACKET (Bottom Left)
          ======================================================== */}
      <div
        className="absolute hidden sm:block"
        style={{
          bottom: '8%',
          left: '3%',
          transform: `translate3d(${mouseOffset.x * -28}px, ${mouseOffset.y * -20}px, 0)`,
          transition: 'transform 0.15s ease-out',
          zIndex: 2,
        }}
      >
        <div className="anim-chips relative">
          <ChipsPacket />
          {/* Soft Shadow */}
          <div
            className="anim-shadow mx-auto w-36 h-7 rounded-full bg-emerald-950/25 blur-lg mt-3"
            style={{ animationDelay: '0s' }}
          />
        </div>
      </div>

      {/* ========================================================
          ITEM 3: CEREAL BOX (Top Right)
          ======================================================== */}
      <div
        className="absolute hidden md:block"
        style={{
          top: '6%',
          right: '3%',
          transform: `translate3d(${mouseOffset.x * 24}px, ${mouseOffset.y * -16}px, 0)`,
          transition: 'transform 0.15s ease-out',
          zIndex: 1,
        }}
      >
        <div className="anim-cereal relative">
          <CerealBox />
          {/* Shadow */}
          <div
            className="anim-shadow mx-auto w-36 h-6 rounded-full bg-amber-950/20 blur-md mt-2"
            style={{ animationDelay: '-4s' }}
          />
        </div>
      </div>

      {/* ========================================================
          ITEM 4: MAGGI NOODLES PACKET (Mid Right)
          ======================================================== */}
      <div
        className="absolute hidden sm:block"
        style={{
          top: '46%',
          right: '2%',
          transform: `translate3d(${mouseOffset.x * 30}px, ${mouseOffset.y * 22}px, 0)`,
          transition: 'transform 0.15s ease-out',
          zIndex: 2,
        }}
      >
        <div className="anim-maggi relative">
          <MaggiPacket />
          {/* Shadow */}
          <div
            className="anim-shadow mx-auto w-36 h-7 rounded-full bg-amber-950/25 blur-lg mt-2"
            style={{ animationDelay: '-3.5s' }}
          />
        </div>
      </div>

      {/* ========================================================
          ITEM 5: OREO BISCUIT PACKET (Bottom Right Accent)
          ======================================================== */}
      <div
        className="absolute hidden lg:block"
        style={{
          bottom: '4%',
          right: '10%',
          transform: `translate3d(${mouseOffset.x * 16}px, ${mouseOffset.y * 18}px, 0)`,
          transition: 'transform 0.15s ease-out',
          zIndex: 1,
        }}
      >
        <div className="anim-oreo relative">
          <OreoPacket />
          {/* Shadow */}
          <div
            className="anim-shadow mx-auto w-36 h-5 rounded-full bg-sky-950/25 blur-md mt-2"
            style={{ animationDelay: '-2s' }}
          />
        </div>
      </div>
    </div>
  );
}
