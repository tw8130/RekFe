import React from 'react';

export const LoanCollectionDoodles: React.FC = () => {
  return (
    <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" className="absolute inset-0">
      <defs>
        <pattern id="loan-collection-doodles" patternUnits="userSpaceOnUse" width="280" height="280" patternTransform="rotate(8)">
          
          {/* Money Bag */}
          <g opacity="0.4">
            <path d="M35,25 L55,25 L60,65 L30,65 L35,25" fill="none" stroke="#D6BD98" strokeWidth="1.8"/>
            <circle cx="45" cy="48" r="12" fill="none" stroke="#D6BD98" strokeWidth="1.5"/>
            <text x="45" y="53" textAnchor="middle" fontSize="12" fill="#D6BD98" fontWeight="bold" opacity="0.8">$</text>
            <path d="M38,18 L52,18 L50,25 L40,25 Z" fill="none" stroke="#D6BD98" strokeWidth="1.5"/>
          </g>

          {/* Stack of Coins */}
          <g opacity="0.35">
            <ellipse cx="200" cy="50" rx="18" ry="6" fill="none" stroke="#D6BD98" strokeWidth="1.5"/>
            <ellipse cx="200" cy="60" rx="18" ry="6" fill="none" stroke="#D6BD98" strokeWidth="1.5"/>
            <ellipse cx="200" cy="70" rx="18" ry="6" fill="none" stroke="#D6BD98" strokeWidth="1.5"/>
            <ellipse cx="200" cy="80" rx="18" ry="6" fill="none" stroke="#D6BD98" strokeWidth="1.5"/>
            <text x="200" y="55" textAnchor="middle" fontSize="8" fill="#D6BD98" opacity="0.7">¢</text>
            <text x="200" y="65" textAnchor="middle" fontSize="8" fill="#D6BD98" opacity="0.7">¢</text>
            <text x="200" y="75" textAnchor="middle" fontSize="8" fill="#D6BD98" opacity="0.7">¢</text>
            <text x="200" y="85" textAnchor="middle" fontSize="8" fill="#D6BD98" opacity="0.7">¢</text>
          </g>

          {/* Bank Building */}
          <g opacity="0.3">
            <rect x="15" y="180" width="40" height="30" rx="2" fill="none" stroke="#D6BD98" strokeWidth="1.8"/>
            <polygon points="15,180 35,165 55,180" fill="none" stroke="#D6BD98" strokeWidth="1.8"/>
            <rect x="28" y="190" width="8" height="12" fill="none" stroke="#D6BD98" strokeWidth="1.2"/>
            <rect x="40" y="190" width="8" height="12" fill="none" stroke="#D6BD98" strokeWidth="1.2"/>
            <circle cx="35" cy="185" r="3" fill="none" stroke="#D6BD98" strokeWidth="1"/>
          </g>

          {/* Hourglass (Time/Loan Deadline) */}
          <g opacity="0.35">
            <path d="M120,30 L140,30 L130,50 L130,70 L140,90 L120,90 L130,70 L130,50 Z" fill="none" stroke="#D6BD98" strokeWidth="1.8"/>
            <line x1="130" y1="50" x2="130" y2="70" stroke="#D6BD98" strokeWidth="1" strokeDasharray="2 2"/>
            <text x="130" y="62" textAnchor="middle" fontSize="7" fill="#D6BD98" opacity="0.6">!</text>
          </g>

          {/* Loan Document */}
          <g opacity="0.35">
            <rect x="170" y="140" width="35" height="45" rx="3" fill="none" stroke="#D6BD98" strokeWidth="1.8"/>
            <rect x="175" y="148" width="25" height="6" rx="1" fill="none" stroke="#D6BD98" strokeWidth="1"/>
            <line x1="175" y1="160" x2="200" y2="160" stroke="#D6BD98" strokeWidth="1" strokeDasharray="3 2"/>
            <line x1="175" y1="168" x2="195" y2="168" stroke="#D6BD98" strokeWidth="1" strokeDasharray="3 2"/>
            <line x1="175" y1="176" x2="198" y2="176" stroke="#D6BD98" strokeWidth="1" strokeDasharray="3 2"/>
            <text x="187" y="154" textAnchor="middle" fontSize="6" fill="#D6BD98" opacity="0.7">LOAN</text>
          </g>

          {/* Growth Chart/Graph */}
          <g opacity="0.3">
            <rect x="100" y="100" width="45" height="35" rx="2" fill="none" stroke="#D6BD98" strokeWidth="1.2"/>
            <line x1="105" y1="130" x2="105" y2="105" stroke="#D6BD98" strokeWidth="1"/>
            <line x1="105" y1="130" x2="140" y2="130" stroke="#D6BD98" strokeWidth="1"/>
            <polyline points="110,125 120,115 130,118 138,108" fill="none" stroke="#D6BD98" strokeWidth="1.5"/>
            <circle cx="138" cy="108" r="2" fill="#D6BD98" opacity="0.5"/>
          </g>

          {/* Handshake (Agreement/Collection) */}
          <g opacity="0.35">
            <path d="M230,180 L240,170 L250,178 L260,168 L270,178" fill="none" stroke="#D6BD98" strokeWidth="1.8"/>
            <circle cx="240" cy="170" r="8" fill="none" stroke="#D6BD98" strokeWidth="1.5"/>
            <circle cx="260" cy="168" r="8" fill="none" stroke="#D6BD98" strokeWidth="1.5"/>
          </g>

          {/* Credit Card */}
          <g opacity="0.3">
            <rect x="50" y="120" width="40" height="25" rx="4" fill="none" stroke="#D6BD98" strokeWidth="1.8"/>
            <rect x="55" y="128" width="20" height="4" rx="1" fill="none" stroke="#D6BD98" strokeWidth="1"/>
            <text x="75" y="138" textAnchor="middle" fontSize="6" fill="#D6BD98" opacity="0.7">•••• 1234</text>
          </g>

          {/* Briefcase (Collections) */}
          <g opacity="0.3">
            <rect x="220" y="60" width="35" height="25" rx="3" fill="none" stroke="#D6BD98" strokeWidth="1.8"/>
            <rect x="230" y="55" width="15" height="8" rx="2" fill="none" stroke="#D6BD98" strokeWidth="1.5"/>
            <line x1="237" y1="60" x2="237" y2="65" stroke="#D6BD98" strokeWidth="1"/>
          </g>

          {/* Flying Money */}
          <g opacity="0.3">
            <path d="M70,70 L80,68 L82,75 L72,77 Z" fill="none" stroke="#D6BD98" strokeWidth="1.2"/>
            <text x="76" y="74" textAnchor="middle" fontSize="6" fill="#D6BD98" opacity="0.8">$</text>
            <path d="M85,60 L92,59 L93,64 L86,65 Z" fill="none" stroke="#D6BD98" strokeWidth="1"/>
            <text x="89" y="63" textAnchor="middle" fontSize="5" fill="#D6BD98" opacity="0.7">$</text>
          </g>

          {/* Pie Chart (Portfolio Distribution) */}
          <g opacity="0.35">
            <circle cx="45" cy="210" r="18" fill="none" stroke="#D6BD98" strokeWidth="1.5"/>
            <path d="M45,210 L55,195 A18,18 0 0,1 60,225 Z" fill="none" stroke="#D6BD98" strokeWidth="1"/>
            <path d="M45,210 L30,205 A18,18 0 0,1 45,195 Z" fill="none" stroke="#D6BD98" strokeWidth="1"/>
            <circle cx="45" cy="210" r="2" fill="#D6BD98" opacity="0.5"/>
          </g>

          {/* Padlock (Security/Safe) */}
          <g opacity="0.3">
            <rect x="150" y="195" width="16" height="12" rx="2" fill="none" stroke="#D6BD98" strokeWidth="1.5"/>
            <path d="M153,195 L153,188 A5,5 0 0,1 163,188 L163,195" fill="none" stroke="#D6BD98" strokeWidth="1.5"/>
            <circle cx="158" cy="200" r="2" fill="none" stroke="#D6BD98" strokeWidth="1"/>
          </g>

          {/* Target (Collection Goal) */}
          <g opacity="0.3">
            <circle cx="260" cy="130" r="14" fill="none" stroke="#D6BD98" strokeWidth="1.5"/>
            <circle cx="260" cy="130" r="9" fill="none" stroke="#D6BD98" strokeWidth="1.2"/>
            <circle cx="260" cy="130" r="4" fill="none" stroke="#D6BD98" strokeWidth="1"/>
            <circle cx="260" cy="130" r="1.5" fill="#D6BD98" opacity="0.5"/>
          </g>

          {/* Calendar (Payment Due Date) */}
          <g opacity="0.35">
            <rect x="180" y="30" width="20" height="22" rx="2" fill="none" stroke="#D6BD98" strokeWidth="1.5"/>
            <line x1="185" y1="25" x2="185" y2="30" stroke="#D6BD98" strokeWidth="1"/>
            <line x1="195" y1="25" x2="195" y2="30" stroke="#D6BD98" strokeWidth="1"/>
            <text x="190" y="44" textAnchor="middle" fontSize="8" fill="#D6BD98" opacity="0.8">15</text>
          </g>

          {/* Receipt */}
          <g opacity="0.3">
            <path d="M80,230 L105,230 L105,250 L92,245 L80,250 Z" fill="none" stroke="#D6BD98" strokeWidth="1.5"/>
            <line x1="85" y1="235" x2="100" y2="235" stroke="#D6BD98" strokeWidth="1" strokeDasharray="2 1"/>
            <line x1="85" y1="240" x2="98" y2="240" stroke="#D6BD98" strokeWidth="1" strokeDasharray="2 1"/>
          </g>

          {/* Phone (Customer Contact) */}
          <g opacity="0.3">
            <rect x="230" y="220" width="18" height="25" rx="3" fill="none" stroke="#D6BD98" strokeWidth="1.5"/>
            <circle cx="239" cy="230" r="1.5" fill="none" stroke="#D6BD98" strokeWidth="1"/>
            <text x="239" y="240" textAnchor="middle" fontSize="6" fill="#D6BD98" opacity="0.7">📞</text>
          </g>

          {/* Diamond/Gem (High Value) */}
          <g opacity="0.3">
            <polygon points="120,215 130,205 140,215 130,228" fill="none" stroke="#D6BD98" strokeWidth="1.5"/>
            <line x1="130" y1="205" x2="130" y2="228" stroke="#D6BD98" strokeWidth="0.8"/>
          </g>

          {/* Refresh/Exchange (Transaction) */}
          <g opacity="0.3">
            <path d="M15,90 L25,85 L22,95 Z" fill="none" stroke="#D6BD98" strokeWidth="1.2"/>
            <path d="M25,85 A12,12 0 1,1 20,100" fill="none" stroke="#D6BD98" strokeWidth="1.2"/>
            <path d="M40,105 L30,110 L33,100 Z" fill="none" stroke="#D6BD98" strokeWidth="1.2"/>
          </g>

          {/* Small Decorative Elements */}
          <g opacity="0.2">
            {/* Dollar signs scattered */}
            <text x="160" y="95" fontSize="10" fill="#D6BD98">$</text>
            <text x="90" y="15" fontSize="8" fill="#D6BD98">¢</text>
            <text x="210" y="115" fontSize="9" fill="#D6BD98">€</text>
            <text x="145" y="245" fontSize="7" fill="#D6BD98">£</text>
            <text x="255" y="95" fontSize="8" fill="#D6BD98">¥</text>
            
            {/* Small dots */}
            <circle cx="115" cy="75" r="1.5" fill="#D6BD98"/>
            <circle cx="195" cy="195" r="1.5" fill="#D6BD98"/>
            <circle cx="75" cy="105" r="1.5" fill="#D6BD98"/>
            <circle cx="245" cy="45" r="1.5" fill="#D6BD98"/>
            <circle cx="35" cy="155" r="1.5" fill="#D6BD98"/>
          </g>
        </pattern>
        
        {/* Soft Gradient Overlay */}
        <linearGradient id="loan-doodle-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#D6BD98" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#40322E" stopOpacity="0.05" />
        </linearGradient>
      </defs>
      
      <rect width="100%" height="100%" fill="url(#loan-collection-doodles)"/>
      <rect width="100%" height="100%" fill="url(#loan-doodle-gradient)"/>
    </svg>
  );
};