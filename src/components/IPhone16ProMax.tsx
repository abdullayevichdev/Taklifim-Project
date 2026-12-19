import React from 'react';

interface IPhone16ProMaxProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * CSS mockup of an iPhone 16 Pro Max: titanium band, thin black bezel, Dynamic Island,
 * Action/volume buttons on the left, side button and Camera Control on the right.
 * The screen has the real 9 : 19.5 aspect ratio; size it with the width in `className`.
 */
export const IPhone16ProMax: React.FC<IPhone16ProMaxProps> = ({ children, className = '' }) => (
  <div className={`relative select-none ${className}`}>
    {/* Side buttons (sit behind the band, peeking out 3px) */}
    <span aria-hidden="true" className="absolute -left-[3px] top-[17%] h-[4.5%] w-[4px] rounded-l-[3px] bg-gradient-to-r from-[#8E867B] to-[#C9C1B5]" />
    <span aria-hidden="true" className="absolute -left-[3px] top-[24.5%] h-[8%] w-[4px] rounded-l-[3px] bg-gradient-to-r from-[#8E867B] to-[#C9C1B5]" />
    <span aria-hidden="true" className="absolute -left-[3px] top-[34%] h-[8%] w-[4px] rounded-l-[3px] bg-gradient-to-r from-[#8E867B] to-[#C9C1B5]" />
    <span aria-hidden="true" className="absolute -right-[3px] top-[26%] h-[12%] w-[4px] rounded-r-[3px] bg-gradient-to-l from-[#8E867B] to-[#C9C1B5]" />
    <span aria-hidden="true" className="absolute -right-[2px] top-[56%] h-[7%] w-[3px] rounded-r-[2px] bg-gradient-to-l from-[#6F685F] to-[#A39B90]" />

    {/* Titanium band */}
    <div
      className="relative rounded-[17.5%/8.2%] p-[1.6%] shadow-[0_40px_80px_-20px_rgba(40,20,30,0.45),0_18px_36px_-18px_rgba(40,20,30,0.35)]"
      style={{
        background:
          'linear-gradient(135deg, #E9E3DA 0%, #B7AEA2 18%, #F4EFE8 38%, #9D958A 58%, #DCD5CB 78%, #A69E93 100%)',
      }}
    >
      {/* Black bezel */}
      <div className="relative rounded-[16%/7.5%] bg-[#0B0B0C] p-[2.6%] ring-1 ring-black/60">
        {/* Screen */}
        <div className="relative aspect-[9/19.5] rounded-[13.5%/6.3%] overflow-hidden bg-black isolate">
          {children}

          {/* Dynamic Island */}
          <div
            aria-hidden="true"
            className="absolute z-40 top-[1.6%] left-1/2 -translate-x-1/2 w-[31%] h-[4%] rounded-full bg-black flex items-center justify-end pr-[5%] pointer-events-none"
          >
            <span className="w-[13%] aspect-square rounded-full bg-[#141821] ring-1 ring-white/10" />
          </div>

          {/* Soft glass reflection */}
          <div
            aria-hidden="true"
            className="absolute inset-0 z-30 pointer-events-none"
            style={{ background: 'linear-gradient(120deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0) 32%)' }}
          />
        </div>
      </div>
    </div>
  </div>
);

export default IPhone16ProMax;
