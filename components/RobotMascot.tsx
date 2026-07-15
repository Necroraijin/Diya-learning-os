"use client";

import React from "react";

// Cute AI mascot approximating the robot shown in the DIYA design mock.
export default function RobotMascot({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="robotBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e9e7f7" />
        </linearGradient>
        <linearGradient id="robotFace" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#312a5e" />
          <stop offset="1" stopColor="#1e1840" />
        </linearGradient>
      </defs>

      {/* shadow */}
      <ellipse cx="60" cy="110" rx="28" ry="5" fill="#000000" opacity="0.06" />

      {/* antenna */}
      <line x1="60" y1="34" x2="60" y2="22" stroke="#c9c5e6" strokeWidth="3" strokeLinecap="round" />
      <circle cx="60" cy="19" r="4.5" fill="#8b5cf6" />

      {/* ears */}
      <rect x="24" y="52" width="7" height="18" rx="3.5" fill="#dcd9ef" />
      <rect x="89" y="52" width="7" height="18" rx="3.5" fill="#dcd9ef" />

      {/* body */}
      <rect x="30" y="34" width="60" height="54" rx="27" fill="url(#robotBody)" stroke="#d9d6ec" strokeWidth="1.5" />

      {/* face screen */}
      <rect x="39" y="46" width="42" height="31" rx="15.5" fill="url(#robotFace)" />

      {/* eyes */}
      <circle cx="51" cy="61.5" r="5.2" fill="#9d8bff" />
      <circle cx="69" cy="61.5" r="5.2" fill="#9d8bff" />
      <circle cx="52.6" cy="59.8" r="1.7" fill="#ffffff" />
      <circle cx="70.6" cy="59.8" r="1.7" fill="#ffffff" />

      {/* cheek glow */}
      <circle cx="43" cy="69" r="2.4" fill="#ffb4d8" opacity="0.7" />
      <circle cx="77" cy="69" r="2.4" fill="#ffb4d8" opacity="0.7" />
    </svg>
  );
}
