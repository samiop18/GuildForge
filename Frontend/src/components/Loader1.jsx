import React from 'react';

const Loader1 = () => {
  return (
    <div className="flex items-center justify-center h-full w-full relative" style={{ transform: 'scale(1.3)' }}>
      <style>
        {`
          @keyframes bounce {
            0%, 100% { translate: 0px 36px; }
            50% { translate: 0px 46px; }
          }
          @keyframes bounce2 {
            0%, 100% { translate: 0px 46px; }
            50% { translate: 0px 56px; }
          }
          @keyframes umbral {
            0% { stop-color: #22c55e2e; }
            50% { stop-color: #4ade80; }
            100% { stop-color: #4ade802e; }
          }
          @keyframes particles {
            0%, 100% { translate: 0px 16px; }
            50% { translate: 0px 6px; }
          }
          .particles {
            animation: particles 4s ease-in-out infinite;
          }
          .animatedStop {
            animation: umbral 4s infinite;
          }
          #bounce {
            animation: bounce 4s ease-in-out infinite;
            translate: 0px 36px;
          }
          #bounce2 {
            animation: bounce2 4s ease-in-out infinite;
            translate: 0px 46px;
            animation-delay: 0.5s;
          }
        `}
      </style>
      <svg xmlns="http://www.w3.org/2000/svg" height={200} width={200}>
        <g style={{ order: -1 }}>
          <polygon transform="rotate(45 100 100)" strokeWidth={1} stroke="#22c55e" fill="none" points="70,70 148,50 130,130 50,150" id="bounce" />
          <polygon transform="rotate(45 100 100)" strokeWidth={1} stroke="#4ade80a4" fill="none" points="70,70 148,50 130,130 50,150" id="bounce2" />
          <polygon transform="rotate(45 100 100)" strokeWidth={2} fill="#14532d" points="70,70 150,50 130,130 50,150" />
          <polygon strokeWidth={2} fill="url(#gradiente)" points="100,70 150,100 100,130 50,100" />
          <defs>
            <linearGradient y2="100%" x2="10%" y1="0%" x1="0%" id="gradiente">
              <stop style={{ stopColor: '#052e16', stopOpacity: 1 }} offset="20%" />
              <stop style={{ stopColor: '#14532d', stopOpacity: 1 }} offset="60%" />
            </linearGradient>
          </defs>
          <polygon transform="translate(20, 31)" strokeWidth={2} fill="#16a34a" points="80,50 80,75 80,99 40,75" />
          <polygon transform="translate(20, 31)" strokeWidth={2} fill="url(#gradiente2)" points="40,-40 80,-40 80,99 40,75" />
          <defs>
            <linearGradient y2="100%" x2="0%" y1="-17%" x1="10%" id="gradiente2">
              <stop style={{ stopColor: '#16a34a00', stopOpacity: 1 }} offset="20%" />
              <stop style={{ stopColor: '#22c55e54', stopOpacity: 1 }} offset="100%" className="animatedStop" />
            </linearGradient>
          </defs>
          <polygon transform="rotate(180 100 100) translate(20, 20)" strokeWidth={2} fill="#22c55e" points="80,50 80,75 80,99 40,75" />
          <polygon transform="rotate(0 100 100) translate(60, 20)" strokeWidth={2} fill="url(#gradiente3)" points="40,-40 80,-40 80,85 40,110.2" />
          <defs>
            <linearGradient y2="100%" x2="10%" y1="0%" x1="0%" id="gradiente3">
              <stop style={{ stopColor: '#22c55e00', stopOpacity: 1 }} offset="20%" />
              <stop style={{ stopColor: '#22c55e54', stopOpacity: 1 }} offset="100%" className="animatedStop" />
            </linearGradient>
          </defs>
          <polygon transform="rotate(45 100 100) translate(80, 95)" strokeWidth={2} fill="#ffffff" points="5,0 5,5 0,5 0,0" className="particles" />
          <polygon transform="rotate(45 100 100) translate(80, 55)" strokeWidth={2} fill="#22c55e" points="6,0 6,6 0,6 0,0" className="particles" />
          <polygon transform="rotate(45 100 100) translate(70, 80)" strokeWidth={2} fill="#22c55e" points="2,0 2,2 0,2 0,0" className="particles" />
          <polygon strokeWidth={2} fill="#166534" points="29.5,99.8 100,142 100,172 29.5,130" />
          <polygon transform="translate(50, 92)" strokeWidth={2} fill="#14532d" points="50,50 120.5,8 120.5,35 50,80" />
        </g>
      </svg>
    </div>
  );
}

export default Loader1;
