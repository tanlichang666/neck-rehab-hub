import React from 'react';
import { NDIDisabilityLevel } from '../types/clinical';

/**
 * Editorial Scandinavian / Japanese Magazine Style Inline SVG Library
 * - Zero network requests, instant 0ms first-paint, crisp at any Retina DPI
 * - Seamlessly floats directly on the #FAF9F4 warm paper canvas (zero white boxes)
 * - Harmonized palette: Warm Alabaster, Deep Mineral Ink, Sunlit Apricot/Terracotta, Porcelain Mineral Blue, Eucalyptus Sage
 */

interface HomePostureIllustrationProps {
  relaxed: boolean;
  className?: string;
}

export const HomePostureIllustration: React.FC<HomePostureIllustrationProps> = ({
  relaxed,
  className = '',
}) => {
  return (
    <div className={`relative w-full max-w-[340px] aspect-square mx-auto select-none ${className}`}>
      {/* State A: Desk Slouch / Neck Fatigue (NeckGo Editorial Composition) */}
      <svg
        viewBox="0 0 360 360"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="办公久坐低头示意插画"
        className={`absolute inset-0 h-full w-full transition-all duration-300 ease-out ${
          relaxed ? 'opacity-0 scale-[0.98] pointer-events-none' : 'opacity-100 scale-100'
        }`}
      >
        {/* Ambient soft sunlight wash behind desk */}
        <circle cx="152" cy="146" r="96" fill="#F4EFE2" opacity="0.6" />

        {/* Subtle botanical leaf accent peeking quietly on left */}
        <path
          d="M 48 164 C 52 142 66 130 78 128 C 76 146 64 160 48 164 Z"
          fill="#EAF3E7"
          stroke="#7FA876"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.85"
        />
        <path
          d="M 55 156 Q 64 144 72 135"
          stroke="#7FA876"
          strokeWidth="1"
          strokeLinecap="round"
          opacity="0.7"
        />

        {/* ===== Minimalist Wireframe Monitor & Desk (Clean Editorial Line Art) ===== */}
        {/* Desk hairline plane */}
        <line
          x1="154"
          y1="184"
          x2="322"
          y2="184"
          stroke="#465D66"
          strokeWidth="1.65"
          strokeLinecap="round"
        />
        {/* Playful editorial stipple dots underneath desk line (Signature tactile touch) */}
        <g fill="#5B737C" opacity="0.7">
          <circle cx="168" cy="190" r="1.1" />
          <circle cx="179" cy="188.5" r="0.9" />
          <circle cx="192" cy="191.5" r="1.2" />
          <circle cx="206" cy="189" r="0.9" />
          <circle cx="218" cy="191" r="1.1" />
          <circle cx="235" cy="188.5" r="1.0" />
          <circle cx="250" cy="191.5" r="1.2" />
          <circle cx="264" cy="189" r="0.9" />
          <circle cx="277" cy="191" r="1.3" />
          <circle cx="289" cy="188.5" r="0.9" />
          <circle cx="301" cy="191" r="1.1" />
          <circle cx="312" cy="189.5" r="1.0" />
          <circle cx="185" cy="194" r="0.8" />
          <circle cx="242" cy="194.5" r="0.8" />
          <circle cx="295" cy="194" r="0.9" />
        </g>

        {/* Keyboard & mouse silhouette */}
        <path
          d="M 205 184 L 246 184 L 244 179.5 L 208 179.5 Z"
          fill="#FAF9F4"
          stroke="#465D66"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />

        {/* Monitor stand */}
        <path
          d="M 278 156 L 284 184 M 266 184 L 298 184"
          stroke="#465D66"
          strokeWidth="1.65"
          strokeLinecap="round"
        />
        {/* Monitor screen side-angle shell */}
        <path
          d="M 262 94 L 298 94 C 301 94 303 96 302.5 99 L 295 154 C 294.5 157 292 159 289 159 L 254 159 C 251 159 249 157 249.5 154 L 257 99 C 257.5 96 259.5 94 262 94 Z"
          fill="#FAF9F4"
          stroke="#465D66"
          strokeWidth="1.65"
          strokeLinejoin="round"
        />
        {/* Inner screen bezel line */}
        <path
          d="M 263 101 L 257 151"
          stroke="#7B96A2"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.7"
        />
        {/* Tiny warm screen glow lines */}
        <line x1="268" y1="114" x2="288" y2="114" stroke="#E2B86B" strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />
        <line x1="266" y1="122" x2="282" y2="122" stroke="#9AB8C7" strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />

        {/* ===== Minimalist Curved Wireframe Chair ===== */}
        {/* Chair legs */}
        <path
          d="M 80 229 L 61 324 M 88 230 L 106 322 M 136 229 L 154 322"
          stroke="#465D66"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        {/* Chair molded backrest & seat shell */}
        <path
          d="M 45 162 C 39 162 39 175 43 190 C 48 209 62 228 84 230 L 142 230 C 149 230 153 226 151 221 C 146 216 130 218 106 218 C 82 218 69 208 62 188 C 57 173 53 162 45 162 Z"
          fill="#FAF9F4"
          stroke="#465D66"
          strokeWidth="1.65"
          strokeLinejoin="round"
        />

        {/* ===== Seated Person (Painterly Editorial Flat Shapes) ===== */}
        {/* Back ankle & sock (left foot resting slightly further) */}
        <path
          d="M 262 246 L 284 256 L 298 242 C 304 237 314 242 310 250 C 305 260 288 273 277 277 C 269 280 262 276 258 268 L 252 254 Z"
          fill="#C58B77"
        />
        <path
          d="M 255 250 L 270 256 L 265 266 L 251 258 Z"
          fill="#E8C29F"
        />

        {/* Front ankle & sock */}
        <path
          d="M 157 294 L 176 300 L 178 313 C 186 317 195 322 191 327 C 186 332 162 325 147 319 C 140 316 141 307 146 300 Z"
          fill="#C58B77"
        />
        <path
          d="M 152 292 L 172 296 L 169 306 L 150 301 Z"
          fill="#D49A86"
          opacity="0.45"
        />

        {/* Wide Flowy Porcelain Mineral-Blue Trousers (Back leg extended gently) */}
        <path
          d="M 132 184 L 222 186 C 234 186 244 195 250 208 L 276 250 L 236 270 L 204 224 L 130 222 Z"
          fill="#6C8FA3"
        />
        {/* Gouache tonal shadow patch on back trouser leg */}
        <path
          d="M 218 206 C 232 214 244 232 254 252 L 238 263 C 228 246 214 226 206 218 Z"
          fill="#5B7E92"
          opacity="0.55"
        />

        {/* Wide Flowy Trousers (Front leg draped down) */}
        <path
          d="M 73 185 C 76 182 146 183 188 185 C 206 186 215 196 213 213 L 201 300 L 146 297 L 152 227 L 86 224 C 71 223 64 211 67 196 C 68 190 70 187 73 185 Z"
          fill="#85A7B9"
        />
        {/* Soft painterly highlights & organic dry-brush creases on trousers */}
        <path
          d="M 94 194 C 122 192 152 193 178 196 C 170 206 146 211 112 211 C 94 211 85 204 94 194 Z"
          fill="#9FBDCC"
          opacity="0.55"
        />
        <path
          d="M 164 216 C 176 215 194 218 196 236 L 190 293 L 166 292 L 170 236 Z"
          fill="#7396A9"
          opacity="0.45"
        />
        <path
          d="M 152 225 C 166 226 176 224 185 220"
          stroke="#597B8E"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.45"
        />

        {/* Rear forearm resting toward desk */}
        <path
          d="M 158 148 L 192 175 L 222 177 C 228 177 232 181 229 183 L 188 184 L 150 162 Z"
          fill="#EBC49F"
        />

        {/* Cozy Sunlit Honey-Apricot Knit Sweater (leaning gently forward) */}
        <g className="animate-breathe">
          <path
            d="M 118 106 C 134 103 150 112 157 128 L 164 156 L 158 191 L 71 191 C 68 166 78 134 96 116 C 103 109 110 107 118 106 Z"
            fill="#F3CA68"
          />
          {/* Subtle terracotta-amber shadow fold along back/waist */}
          <path
            d="M 76 164 C 82 146 93 128 105 117 C 98 138 96 162 98 191 L 71 191 C 71 180 73 171 76 164 Z"
            fill="#E5AC4E"
            opacity="0.42"
          />
          {/* Delicate horizontal knit stripes (Cream-oat watercolor bands) */}
          <path d="M 88 128 Q 116 124 146 130" stroke="#FBF0CB" strokeWidth="4" strokeLinecap="round" opacity="0.6" />
          <path d="M 80 144 Q 114 140 152 146" stroke="#FBF0CB" strokeWidth="4" strokeLinecap="round" opacity="0.6" />
          <path d="M 75 161 Q 114 157 156 163" stroke="#FBF0CB" strokeWidth="4" strokeLinecap="round" opacity="0.55" />
          <path d="M 73 176 Q 114 173 156 178" stroke="#FBF0CB" strokeWidth="3.5" strokeLinecap="round" opacity="0.5" />

          {/* Front Sleeve & Reaching Hand */}
          <path
            d="M 118 124 C 128 121 139 128 145 142 L 156 164 L 194 159 L 196 175 L 148 180 C 138 181 130 175 126 166 L 114 139 C 111 132 113 126 118 124 Z"
            fill="#F6D379"
          />
          <path d="M 122 142 L 138 136" stroke="#FBF0CB" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
          <path d="M 130 158 L 148 152" stroke="#FBF0CB" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
          {/* Hand gently hovering over keyboard */}
          <path
            d="M 193 160 L 216 157 C 224 156 232 162 234 168 C 235 170 232 171 229 169 L 222 165 L 224 174 C 224 176 221 177 219 175 L 214 168 L 211 174 C 210 176 207 175 206 173 L 204 169 L 194 173 Z"
            fill="#F2CCA7"
          />

          {/* Forward-Leaning Neck & Profile Head */}
          <path
            d="M 130 107 L 144 92 L 156 100 L 144 116 Z"
            fill="#EAC19C"
          />
          {/* Head & soft face profile */}
          <path
            d="M 136 81 C 136 66 152 60 163 68 C 169 72 171 80 170 86 L 173 91 C 174 93 172 95 169 95 L 166 101 C 163 105 156 106 149 102 C 141 98 136 90 136 81 Z"
            fill="#F4D1B0"
          />
          {/* Crisp editorial charcoal hair */}
          <path
            d="M 133 83 C 131 70 138 58 152 57 C 163 56 171 63 172 72 C 166 69 160 69 154 73 C 149 77 146 84 142 87 C 138 88 134 86 133 83 Z"
            fill="#2B2A27"
          />
          {/* Tiny ear */}
          <circle cx="145" cy="86" r="3.2" fill="#F4D1B0" />
          {/* Subtle minimal eye dot looking toward screen */}
          <circle cx="164.5" cy="84" r="1.4" fill="#2B2A27" />

          {/* Gentle Terracotta Neck Tension Ripples (subtle hint to stretch!) */}
          <g className="animate-pulse-soft" stroke="#D47847" strokeWidth="1.7" strokeLinecap="round">
            <path d="M 122 86 Q 116 93 121 101" />
            <path d="M 114 89 Q 109 94 113 100" opacity="0.65" />
          </g>
        </g>
      </svg>

      {/* State B: Upright Chin-Tucked Neck Relief (Tap Interactive Transformation!) */}
      <svg
        viewBox="0 0 360 360"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="坐直微收下巴舒颈示意插画"
        className={`absolute inset-0 h-full w-full transition-all duration-300 ease-out ${
          relaxed ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.02] pointer-events-none'
        }`}
      >
        {/* Warm sunlit aura behind upright posture */}
        <circle cx="176" cy="140" r="102" fill="#FDF5DE" opacity="0.72" />
        <circle cx="176" cy="140" r="74" fill="#EAF3E7" opacity="0.45" />

        {/* Delicate Porcelain-Blue Vertical Alignment Plumb Line */}
        <line
          x1="158"
          y1="38"
          x2="158"
          y2="314"
          stroke="#3C6E8A"
          strokeWidth="1.35"
          strokeDasharray="4 5"
          opacity="0.5"
        />

        {/* Floating Eucalyptus Botanical Leaves (Calm Vitality) */}
        <g opacity="0.88">
          <path
            d="M 244 102 C 254 88 272 82 284 85 C 276 100 260 108 244 102 Z"
            fill="#EAF3E7"
            stroke="#7FA876"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
          <path d="M 250 99 Q 264 92 276 88" stroke="#7FA876" strokeWidth="1" strokeLinecap="round" />

          <path
            d="M 76 112 C 66 96 70 78 82 68 C 90 83 89 101 76 112 Z"
            fill="#E8F1F5"
            stroke="#3C6E8A"
            strokeWidth="1.2"
            strokeLinejoin="round"
            opacity="0.85"
          />
        </g>

        {/* Minimalist Wireframe Chair (Same Chair, Upright Poise) */}
        <path
          d="M 118 229 L 101 322 M 126 230 L 142 320 M 176 229 L 194 320"
          stroke="#465D66"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <path
          d="M 96 156 C 90 156 90 172 93 189 C 98 209 109 228 128 230 L 186 230 C 193 230 197 226 194 221 C 189 216 174 218 150 218 C 126 218 114 208 110 186 C 107 170 103 156 96 156 Z"
          fill="#FAF9F4"
          stroke="#465D66"
          strokeWidth="1.65"
          strokeLinejoin="round"
        />

        {/* Relaxed Feet & Terracotta Socks */}
        <path
          d="M 220 296 L 240 299 L 244 313 C 253 317 262 321 258 327 C 252 332 227 327 212 321 C 206 318 207 308 212 301 Z"
          fill="#C58B77"
        />
        <path
          d="M 176 297 L 196 300 L 199 313 C 207 317 216 321 212 327 C 206 332 182 327 168 321 C 162 318 163 308 168 301 Z"
          fill="#B37A67"
        />

        {/* Porcelain Mineral-Blue Wide Trousers (Calm Balanced Seated Pose) */}
        <path
          d="M 142 186 L 234 188 C 248 189 256 199 254 216 L 245 300 L 197 298 L 201 226 L 140 223 Z"
          fill="#6C8FA3"
        />
        <path
          d="M 118 186 C 128 183 180 184 212 187 C 228 189 235 199 233 216 L 218 300 L 166 298 L 174 227 L 128 225 C 114 224 108 213 111 198 C 112 192 114 188 118 186 Z"
          fill="#85A7B9"
        />
        <path
          d="M 134 195 C 158 193 184 194 206 198 C 198 208 176 213 146 213 C 132 213 126 205 134 195 Z"
          fill="#9FBDCC"
          opacity="0.55"
        />

        {/* Upright Seated Torso in Sunlit Apricot Sweater */}
        <g className="animate-breathe">
          <path
            d="M 142 104 C 154 101 174 104 184 118 C 192 132 194 164 192 193 L 118 193 C 116 166 120 132 130 115 C 134 108 137 105 142 104 Z"
            fill="#F3CA68"
          />
          {/* Warm shadow fold */}
          <path
            d="M 120 162 C 121 142 126 124 134 114 C 133 138 134 164 138 193 L 118 193 Z"
            fill="#E5AC4E"
            opacity="0.38"
          />
          {/* Knit stripes */}
          <path d="M 129 128 Q 156 125 184 129" stroke="#FBF0CB" strokeWidth="4" strokeLinecap="round" opacity="0.62" />
          <path d="M 124 145 Q 156 142 188 146" stroke="#FBF0CB" strokeWidth="4" strokeLinecap="round" opacity="0.62" />
          <path d="M 121 162 Q 156 160 190 163" stroke="#FBF0CB" strokeWidth="4" strokeLinecap="round" opacity="0.58" />
          <path d="M 119 178 Q 156 176 191 179" stroke="#FBF0CB" strokeWidth="3.5" strokeLinecap="round" opacity="0.52" />

          {/* Relaxed Open Shoulders & Arms Gently Resting on Lap */}
          <path
            d="M 140 122 C 149 120 156 128 158 140 L 164 176 L 198 179 L 198 193 L 154 191 C 145 190 139 184 138 174 L 134 136 C 133 128 135 123 140 122 Z"
            fill="#F6D379"
          />
          <path
            d="M 196 180 L 216 182 C 222 183 224 188 220 191 L 196 192 Z"
            fill="#F2CCA7"
          />

          {/* Straight Elongated Neck (Neutral Alignment!) */}
          <path
            d="M 149 104 L 151 84 L 166 85 L 166 106 Z"
            fill="#EAC19C"
          />

          {/* Head Gently Retracted & Balanced Upright */}
          <path
            d="M 143 68 C 144 52 162 47 173 56 C 178 60 180 68 178 75 L 181 80 C 181 82 179 84 176 84 L 173 91 C 170 95 162 96 154 93 C 146 89 142 79 143 68 Z"
            fill="#F4D1B0"
          />
          {/* Crisp editorial charcoal hair */}
          <path
            d="M 140 71 C 139 56 149 45 164 46 C 175 47 182 55 181 64 C 175 60 168 60 162 64 C 156 68 153 74 148 77 C 144 78 141 75 140 71 Z"
            fill="#2B2A27"
          />
          {/* Ear aligned directly over shoulder */}
          <circle cx="154" cy="75" r="3.2" fill="#F4D1B0" />
          {/* Serene happy closed eye + gentle smile */}
          <path d="M 168 72 Q 172 69 175 72" stroke="#2B2A27" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M 171 84 Q 174 86 177 84" stroke="#B68062" strokeWidth="1.35" strokeLinecap="round" />

          {/* Delicate Porcelain-Blue Chin Tuck Indicator Arrow */}
          <g stroke="#3C6E8A" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <line x1="216" y1="86" x2="194" y2="86" />
            <polyline points="200,81 194,86 200,91" />
          </g>
        </g>

        {/* Ground shadow line */}
        <line x1="88" y1="325" x2="268" y2="325" stroke="#DFDAD0" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </div>
  );
};

/**
 * Splash / Welcome Screen Illustration — Serene Neck Elongation & Sunlit Calm
 */
export const SplashWelcomeIllustration: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 320 240"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="颈享安康舒缓护颈插画"
    className={`w-full max-w-[280px] h-auto mx-auto select-none ${className}`}
  >
    {/* Soft morning sun disc */}
    <circle cx="160" cy="116" r="78" fill="#F4EFE1" />
    <circle cx="222" cy="70" r="26" fill="#F4D57A" opacity="0.42" />

    {/* Editorial botanical arch */}
    <path
      d="M 68 182 C 62 142 74 102 104 78"
      stroke="#7FA876"
      strokeWidth="1.4"
      strokeLinecap="round"
      opacity="0.7"
    />
    <path
      d="M 76 130 C 60 122 54 108 60 98 C 72 102 80 116 76 130 Z"
      fill="#EAF3E7"
      stroke="#7FA876"
      strokeWidth="1.2"
    />
    <path
      d="M 86 102 C 78 88 82 74 93 68 C 99 78 96 92 86 102 Z"
      fill="#EAF3E7"
      stroke="#7FA876"
      strokeWidth="1.2"
    />

    {/* Delicate Porcelain-Blue Horizon Line & Stipples */}
    <line x1="64" y1="196" x2="256" y2="196" stroke="#465D66" strokeWidth="1.5" strokeLinecap="round" />
    <g fill="#5B737C" opacity="0.6">
      <circle cx="92" cy="202" r="1.1" />
      <circle cx="118" cy="200.5" r="0.9" />
      <circle cx="144" cy="203" r="1.1" />
      <circle cx="186" cy="201" r="1.0" />
      <circle cx="212" cy="202.5" r="1.1" />
      <circle cx="232" cy="200.5" r="0.9" />
    </g>

    {/* Gentle Character Bust: Upright, Eyes Closed, Serene Shoulder Drop */}
    <g className="animate-breathe">
      {/* Porcelain Mineral-Blue Collar / Drape */}
      <path
        d="M 106 196 C 110 162 128 148 160 148 C 192 148 210 162 214 196 Z"
        fill="#82A4B7"
      />
      {/* Sunlit Apricot Cozy Scarf / Shoulder Wrap */}
      <path
        d="M 122 158 C 138 148 182 148 198 158 C 194 176 178 182 160 182 C 142 182 126 176 122 158 Z"
        fill="#F3CA68"
      />
      <path d="M 134 166 Q 160 172 186 166" stroke="#FBF0CB" strokeWidth="3" strokeLinecap="round" opacity="0.65" />

      {/* Neck */}
      <rect x="148" y="122" width="24" height="32" rx="10" fill="#ECC5A1" />

      {/* Calm Face Oval */}
      <rect x="134" y="72" width="52" height="60" rx="25" fill="#F4D1B0" />
      {/* Minimal Hair Crown */}
      <path
        d="M 132 100 C 131 74 146 62 161 62 C 176 62 189 74 188 100 C 181 88 171 84 160 84 C 149 84 139 88 132 100 Z"
        fill="#2B2A27"
      />
      {/* Serene Closed Eyes & Soft Blush */}
      <path d="M 145 103 Q 150 99 155 103" stroke="#2B2A27" strokeWidth="1.65" strokeLinecap="round" />
      <path d="M 165 103 Q 170 99 175 103" stroke="#2B2A27" strokeWidth="1.65" strokeLinecap="round" />
      <circle cx="144" cy="111" r="4" fill="#E39D7E" opacity="0.32" />
      <circle cx="176" cy="111" r="4" fill="#E39D7E" opacity="0.32" />
      <path d="M 155 117 Q 160 121 165 117" stroke="#A87458" strokeWidth="1.5" strokeLinecap="round" />

      {/* Gentle Breath Arcs Around Shoulders */}
      <path
        d="M 110 132 Q 100 144 106 158"
        stroke="#3C6E8A"
        strokeWidth="1.4"
        strokeDasharray="3 3"
        strokeLinecap="round"
        opacity="0.65"
      />
      <path
        d="M 210 132 Q 220 144 214 158"
        stroke="#D47847"
        strokeWidth="1.4"
        strokeDasharray="3 3"
        strokeLinecap="round"
        opacity="0.65"
      />
    </g>
  </svg>
);

/**
 * NeckGo Signature Peeled Paper Sticker Badge (Screenshot 2 Top-Right Charm!)
 */
interface PeeledStickerBadgeProps {
  level: NDIDisabilityLevel;
  size?: number;
}

const STICKER_THEMES: Record<
  NDIDisabilityLevel,
  { fill: string; rim: string; peel: string; ink: string; blush: string; mood: 'happy' | 'calm' | 'thoughtful' | 'care' }
> = {
  none_prevent: {
    fill: '#92BF77',
    rim: '#6F9C56',
    peel: '#598243',
    ink: '#2A4020',
    blush: '#76A65C',
    mood: 'happy',
  },
  mild: {
    fill: '#8AB2C6',
    rim: '#628DA3',
    peel: '#4A7287',
    ink: '#1E3947',
    blush: '#6E9AB0',
    mood: 'calm',
  },
  moderate: {
    fill: '#F2CA6C',
    rim: '#D6A641',
    peel: '#BA8B2C',
    ink: '#453112',
    blush: '#E3AA4F',
    mood: 'thoughtful',
  },
  moderate_severe: {
    fill: '#DF9B92',
    rim: '#BE756B',
    peel: '#9F584F',
    ink: '#4D221D',
    blush: '#CB8278',
    mood: 'care',
  },
};

export const PeeledStickerBadge: React.FC<PeeledStickerBadgeProps> = ({ level, size = 68 }) => {
  const t = STICKER_THEMES[level];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 76 76"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="drop-shadow-[0_6px_12px_rgba(43,42,39,0.12)] select-none"
      aria-hidden="true"
    >
      {/* Main circular sticker body with peeled bottom-right cutout */}
      <path
        d="M 38 7 C 55.12 7 69 20.88 69 38 C 69 42.4 68.1 46.5 66.4 50.3 L 49.5 67.2 C 45.9 68.4 42.0 69 38 69 C 20.88 69 7 55.12 7 38 C 7 20.88 20.88 7 38 7 Z"
        fill={t.fill}
        stroke={t.rim}
        strokeWidth="2.4"
      />
      {/* Inner soft ring */}
      <circle cx="38" cy="38" r="24.5" stroke="#FFFFFF" strokeWidth="1" opacity="0.28" />

      {/* Minimalist expressive face */}
      {/* Eyebrows */}
      {t.mood === 'happy' || t.mood === 'calm' ? (
        <>
          <path d="M 27 29.5 Q 29.5 27.5 32 29.5" stroke={t.ink} strokeWidth="1.5" strokeLinecap="round" />
          <path d="M 44 29.5 Q 46.5 27.5 49 29.5" stroke={t.ink} strokeWidth="1.5" strokeLinecap="round" />
        </>
      ) : (
        <>
          <line x1="26" y1="30" x2="32" y2="28.5" stroke={t.ink} strokeWidth="1.5" strokeLinecap="round" />
          <line x1="50" y1="30" x2="44" y2="28.5" stroke={t.ink} strokeWidth="1.5" strokeLinecap="round" />
        </>
      )}

      {/* Eyes */}
      <circle cx="29.5" cy="36" r="2.1" fill={t.ink} />
      <circle cx="46.5" cy="36" r="2.1" fill={t.ink} />

      {/* Tiny warm cheek dashes */}
      <line x1="22.5" y1="40.5" x2="25.5" y2="40.5" stroke={t.ink} strokeWidth="1.3" strokeLinecap="round" opacity="0.45" />
      <line x1="50.5" y1="40.5" x2="53.5" y2="40.5" stroke={t.ink} strokeWidth="1.3" strokeLinecap="round" opacity="0.45" />

      {/* Mouth */}
      {t.mood === 'happy' && (
        <path d="M 33.5 42.5 Q 38 47.5 42.5 42.5" stroke={t.ink} strokeWidth="1.9" strokeLinecap="round" />
      )}
      {t.mood === 'calm' && (
        <path d="M 34 43 Q 38 45.8 42 43" stroke={t.ink} strokeWidth="1.9" strokeLinecap="round" />
      )}
      {t.mood === 'thoughtful' && (
        <path d="M 34 44 Q 38 43.2 42 44" stroke={t.ink} strokeWidth="1.9" strokeLinecap="round" />
      )}
      {t.mood === 'care' && (
        <path d="M 34 45.5 Q 38 42.5 42 45.5" stroke={t.ink} strokeWidth="1.9" strokeLinecap="round" />
      )}

      {/* Curled-up Peeled Corner Flap (Bottom-Right) */}
      <path
        d="M 49.5 67.2 C 50.8 57.5 53.5 52.8 66.4 50.3 C 62.6 58.6 56.8 64.2 49.5 67.2 Z"
        fill={t.peel}
      />
      <path
        d="M 49.5 67.2 C 51.2 58.6 54.4 54.2 66.4 50.3"
        stroke={t.rim}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
};

/**
 * Bespoke Editorial Spot Illustrations for Games Picker Cards
 */
export const GameSpotIllustration: React.FC<{ type: 'starfighter' | 'mckenzie' }> = ({ type }) => {
  if (type === 'starfighter') {
    return (
      <svg viewBox="0 0 88 76" fill="none" className="h-16 w-19 shrink-0 select-none" aria-hidden="true">
        <circle cx="46" cy="38" r="30" fill="#FDF5DE" />
        {/* Delicate dotted orbit */}
        <path
          d="M 14 52 C 26 24 58 14 78 24"
          stroke="#3C6E8A"
          strokeWidth="1.3"
          strokeDasharray="3 4"
          strokeLinecap="round"
          opacity="0.65"
        />
        {/* Pastel planet */}
        <circle cx="67" cy="24" r="7" fill="#E8F1F5" stroke="#3C6E8A" strokeWidth="1.3" />
        {/* Editorial paper-craft starcraft */}
        <g transform="translate(42, 39) rotate(-24)">
          <path
            d="M 0 -18 L 11 10 L 0 5 L -11 10 Z"
            fill="#F3CA68"
            stroke="#2B2A27"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M 0 -18 L 0 5 L 11 10 Z" fill="#D47847" opacity="0.45" />
          <circle cx="0" cy="-3" r="3" fill="#FAF9F4" stroke="#2B2A27" strokeWidth="1.2" />
          {/* Exhaust dot trail */}
          <circle cx="0" cy="14" r="1.8" fill="#D47847" />
          <circle cx="0" cy="20" r="1.2" fill="#D47847" opacity="0.6" />
        </g>
        {/* Minimal sparkles */}
        <path d="M 22 24 L 22 30 M 19 27 L 25 27" stroke="#D47847" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="66" cy="54" r="1.6" fill="#3C6E8A" opacity="0.65" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 88 76" fill="none" className="h-16 w-19 shrink-0 select-none" aria-hidden="true">
      <circle cx="44" cy="38" r="30" fill="#E8F1F5" />
      {/* Plumb alignment line */}
      <line x1="44" y1="12" x2="44" y2="66" stroke="#3C6E8A" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.5" />
      {/* Serene bust silhouette */}
      <path d="M 28 62 C 30 50 36 46 44 46 C 52 46 58 50 60 62 Z" fill="#82A4B7" />
      <rect x="40" y="38" width="8" height="10" rx="3" fill="#ECC5A1" />
      <circle cx="44" cy="29" r="10.5" fill="#F4D1B0" stroke="#2B2A27" strokeWidth="1.3" />
      <path
        d="M 34 29 C 34 21 39 18 44 18 C 49 18 54 21 54 29 C 50 25 47 24 44 24 C 41 24 38 25 34 29 Z"
        fill="#2B2A27"
      />
      {/* Gentle directional chin-tuck / balance arrows */}
      <path d="M 65 30 L 58 30 M 61 27 L 58 30 L 61 33" stroke="#3C6E8A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M 23 48 C 21 40 24 34 28 31" stroke="#7FA876" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
};

/**
 * Editorial Vignette for Hospital Science & Education Header
 */
export const HospitalEduBannerArt: React.FC = () => (
  <svg viewBox="0 0 84 68" fill="none" className="h-15 w-18 shrink-0 select-none" aria-hidden="true">
    <circle cx="46" cy="34" r="26" fill="#E8F1F5" />
    {/* Open minimalist handbook */}
    <path
      d="M 16 22 C 26 19 36 21 42 25 C 48 21 58 19 68 22 L 68 52 C 58 49 48 51 42 55 C 36 51 26 49 16 52 Z"
      fill="#FAF9F4"
      stroke="#3C6E8A"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <line x1="42" y1="25" x2="42" y2="55" stroke="#3C6E8A" strokeWidth="1.3" />
    {/* Minimal text lines */}
    <line x1="23" y1="30" x2="36" y2="30" stroke="#D47847" strokeWidth="1.6" strokeLinecap="round" />
    <line x1="23" y1="36" x2="35" y2="36" stroke="#8CA4B0" strokeWidth="1.3" strokeLinecap="round" />
    <line x1="23" y1="42" x2="33" y2="42" stroke="#8CA4B0" strokeWidth="1.3" strokeLinecap="round" />
    {/* Play / Video bookmark badge on right page */}
    <circle cx="55" cy="36" r="7.5" fill="#F4D57A" />
    <path d="M 53 33 L 58.5 36 L 53 39 Z" fill="#2B2A27" />
    {/* Tiny eucalyptus sprout */}
    <path d="M 66 15 C 72 10 77 11 76 17 C 71 19 67 18 66 15 Z" fill="#7FA876" opacity="0.85" />
  </svg>
);
