import React from 'react';

export const GovernmentBuildingSvg: React.FC<{ className?: string }> = ({ className = "w-full max-w-md h-auto" }) => {
  return (
    <svg 
      className={className} 
      viewBox="0 0 320 180" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      stroke="#C0C0B8"
      strokeWidth="1.2"
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      {/* Triangular Pediment */}
      <polygon points="160,25 40,75 280,75" stroke="#BFBFB6" strokeWidth="1.2" fill="none" />
      
      {/* Pediment circular medallion */}
      <circle cx="160" cy="55" r="7" stroke="#BFBFB6" strokeWidth="1" />
      <circle cx="160" cy="55" r="3" stroke="#BFBFB6" strokeWidth="0.8" />
      
      {/* Horizontal entablature beam */}
      <rect x="36" y="75" width="248" height="6" stroke="#BFBFB6" strokeWidth="1" />
      <rect x="42" y="81" width="236" height="5" stroke="#BFBFB6" strokeWidth="0.8" />
      
      {/* Columns */}
      {/* Column 1 */}
      <line x1="58" y1="86" x2="58" y2="152" stroke="#C5C5BC" strokeWidth="1.2" />
      <line x1="68" y1="86" x2="68" y2="152" stroke="#C5C5BC" strokeWidth="1.2" />
      <line x1="56" y1="86" x2="70" y2="86" stroke="#BFBFB6" strokeWidth="1" />
      <line x1="56" y1="152" x2="70" y2="152" stroke="#BFBFB6" strokeWidth="1" />
      
      {/* Column 2 */}
      <line x1="98" y1="86" x2="98" y2="152" stroke="#C5C5BC" strokeWidth="1.2" />
      <line x1="108" y1="86" x2="108" y2="152" stroke="#C5C5BC" strokeWidth="1.2" />
      <line x1="96" y1="86" x2="110" y2="86" stroke="#BFBFB6" strokeWidth="1" />
      <line x1="96" y1="152" x2="110" y2="152" stroke="#BFBFB6" strokeWidth="1" />

      {/* Center Arch Doorway */}
      <path d="M 148 152 V 120 A 12 12 0 0 1 172 120 V 152" stroke="#BFBFB6" strokeWidth="1.2" />
      <circle cx="160" cy="122" r="1.5" fill="#BFBFB6" stroke="none" />

      {/* Column 3 */}
      <line x1="212" y1="86" x2="212" y2="152" stroke="#C5C5BC" strokeWidth="1.2" />
      <line x1="222" y1="86" x2="222" y2="152" stroke="#C5C5BC" strokeWidth="1.2" />
      <line x1="210" y1="86" x2="224" y2="86" stroke="#BFBFB6" strokeWidth="1" />
      <line x1="210" y1="152" x2="224" y2="152" stroke="#BFBFB6" strokeWidth="1" />

      {/* Column 4 */}
      <line x1="252" y1="86" x2="252" y2="152" stroke="#C5C5BC" strokeWidth="1.2" />
      <line x1="262" y1="86" x2="262" y2="152" stroke="#C5C5BC" strokeWidth="1.2" />
      <line x1="250" y1="86" x2="264" y2="86" stroke="#BFBFB6" strokeWidth="1" />
      <line x1="250" y1="152" x2="264" y2="152" stroke="#BFBFB6" strokeWidth="1" />

      {/* Plinth & Steps */}
      <rect x="30" y="152" width="260" height="6" stroke="#BFBFB6" strokeWidth="1" />
      <rect x="22" y="158" width="276" height="5" stroke="#BFBFB6" strokeWidth="1" />
      <line x1="14" y1="163" x2="306" y2="163" stroke="#BFBFB6" strokeWidth="1.2" />
    </svg>
  );
};
