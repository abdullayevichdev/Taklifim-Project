import React from 'react';
import { PhoneVideo } from './PhoneVideo';

interface HeroPromoVideoProps {
  soundOnLabel: string;
  soundOffLabel: string;
  playLabel: string;
}

/** Promo video inside the home-page hero phone mockup. */
export const HeroPromoVideo: React.FC<HeroPromoVideoProps> = (props) => (
  <PhoneVideo
    {...props}
    src="/video/tashrifim-promo-720.mp4?v=1"
    poster="/video/tashrifim-promo-poster.jpg?v=1"
    // The video's own background, so the space above/below the picture blends in.
    backdropColor="#1E1317"
  />
);

export default HeroPromoVideo;
