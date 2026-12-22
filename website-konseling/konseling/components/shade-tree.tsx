/** Ilustrasi utama: dua kursi berhadapan di bawah pohon rindang. Cahaya datang dari kanan atas. */
export function ShadeTree() {
  return (
    <svg className="scene" viewBox="0 0 640 560" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Dua kursi berhadapan di bawah pohon yang rindang">
      <defs>
        <clipPath id="crown"><path d="M60 258C8 250-14 188 28 146 14 84 78 38 138 58 170 4 262-14 316 26 378-18 474 6 496 66 566 58 616 116 592 172 628 214 594 268 540 264 508 298 452 300 420 276 384 306 322 308 288 280 250 310 188 308 162 278 128 296 80 290 60 258z" /></clipPath>
      </defs>
      <circle cx="560" cy="318" r="46" fill="#fff6dc" />
      <path d="M0 392C90 340 190 352 290 380S520 340 640 372V560H0z" fill="#8fc09a" />
      <path d="M0 430C140 398 260 412 380 424S560 408 640 420V560H0z" fill="#4e9a70" />
      <ellipse cx="312" cy="500" rx="292" ry="44" fill="#2c7453" />
      <path d="M286 262C292 340 284 420 246 494Q316 480 384 496C350 420 346 340 356 262z" fill="#6b3f2a" />
      <path d="M332 262C334 350 340 430 362 491L384 496C350 420 346 340 356 262z" fill="#a4673f" />
      <path d="M296 330C262 306 226 300 196 268L214 262C244 288 276 292 302 304zM346 322C380 304 412 296 436 264L420 260C396 284 370 290 344 298z" fill="#6b3f2a" />
      <g clipPath="url(#crown)">
        <rect x="-20" y="-20" width="680" height="350" fill="#14523f" />
        <circle cx="470" cy="92" r="150" fill="#1f6b4f" /><circle cx="250" cy="70" r="120" fill="#1f6b4f" />
        <circle cx="528" cy="70" r="92" fill="#2f8a63" /><circle cx="300" cy="26" r="78" fill="#2f8a63" />
        <circle cx="556" cy="50" r="48" fill="#58ad7c" /><circle cx="330" cy="6" r="42" fill="#58ad7c" />
      </g>
      <g fill="#14523f"><path d="M96 330q14-12 26 2-14 10-26-2z" /><path d="M500 350q12-14 26-2-10 14-26 2z" /></g>
      <g>
        <ellipse cx="152" cy="508" rx="78" ry="10" fill="#1d5a40" />
        <path d="M108 496l-10 14M186 496l8 14" stroke="#4a2a1c" strokeWidth="8" strokeLinecap="round" />
        <path d="M84 390q4-28 32-26 24 2 26 28l6 54h44q16 0 16 18v18q0 16-16 16h-80q-18 0-20-18z" fill="#e5532d" />
        <path d="M148 446h44q16 0 16 18H132q-16 0-18-16l-10-76q6-9 14-8 22 3 24 28z" fill="#ff7a4d" />
      </g>
      <g>
        <ellipse cx="484" cy="508" rx="78" ry="10" fill="#1d5a40" />
        <path d="M528 496l10 14M450 496l-8 14" stroke="#4a2a1c" strokeWidth="8" strokeLinecap="round" />
        <path d="M552 390q-4-28-32-26-24 2-26 28l-6 54h-44q-16 0-16 18v18q0 16 16 16h80q18 0 20-18z" fill="#f2f0e6" />
        <path d="M552 390q-4-28-32-26 16 6 14 30l-8 70h-98v18q0 16 16 16h80q18 0 20-18z" fill="#cfd8c8" />
      </g>
      <g><ellipse cx="318" cy="510" rx="44" ry="6" fill="#1d5a40" /><path d="M312 466h12v40h-12z" fill="#4a2a1c" /><ellipse cx="318" cy="466" rx="42" ry="9" fill="#a4673f" /><path d="M306 444h22v14q0 6-6 6h-10q-6 0-6-6z" fill="#fff" /><path d="M328 448q9 0 8 6t-9 5" fill="none" stroke="#fff" strokeWidth="3" /></g>
    </svg>
  );
}
