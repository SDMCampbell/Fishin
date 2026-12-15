// Generator for src/art/enemies/crab.svg — "Knuckles McPinch, Undercard Crustacean".
// Washed-up boxer crab: dented shell with a band-aid, one eye swollen shut, barnacle
// "cauliflower ear", taped purple gloves (a pincer pokes through one), cheap title belt.
// Usage: node art/generators/enemies/crab.js   (writes src/art/enemies/crab.svg)
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const N = 'crab-';
const O = '#2c222b';
// squat crab stretched 12% taller, anchored at the feet (y=381), applied identically to every group
const T = 'transform="matrix(1 0 0 1.12 0 -45.6)"';

// ---------- shared shapes ----------
const SHELL = 'M64,238 C56,206 68,178 92,162 C108,152 124,148 140,150 C158,140 184,136 204,140 C210,134 222,132 228,140 C232,150 240,152 248,144 C270,138 298,148 318,166 C338,184 348,214 342,242 C338,264 324,282 304,292 C290,298 278,296 264,302 C246,308 226,302 206,308 C184,312 164,302 144,306 C124,308 106,298 92,288 C76,276 66,258 64,238Z';
const GLOVE_L = 'M42,236 C22,216 18,178 32,154 C46,132 78,126 100,138 C120,150 128,174 122,198 C118,218 110,234 98,242 C80,250 56,248 42,236Z';
const GLOVE_R = 'M300,280 C284,258 284,222 300,204 C316,186 352,186 370,204 C386,222 388,252 376,272 C366,290 344,298 324,296 C312,294 306,288 300,280Z';

let o = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
<defs>
<linearGradient id="${N}shell" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ec9a55"/><stop offset=".55" stop-color="#d4683e"/><stop offset="1" stop-color="#a8483a"/></linearGradient>
<linearGradient id="${N}leg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e0844a"/><stop offset="1" stop-color="#a24a3c"/></linearGradient>
<linearGradient id="${N}belly" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4dcb0"/><stop offset="1" stop-color="#c99a7a"/></linearGradient>
<linearGradient id="${N}glove" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a476ae"/><stop offset=".6" stop-color="#7a5288"/><stop offset="1" stop-color="#53385f"/></linearGradient>
<linearGradient id="${N}gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe2a0"/><stop offset=".5" stop-color="#dcae5c"/><stop offset="1" stop-color="#986951"/></linearGradient>
<radialGradient id="${N}bruise" cx=".4" cy=".4" r=".7"><stop offset="0" stop-color="#a5729f"/><stop offset=".7" stop-color="#7d4f82"/><stop offset="1" stop-color="#5a3a64"/></radialGradient>
<clipPath id="${N}cc"><path d="${SHELL}"/></clipPath>
<clipPath id="${N}gl"><path d="${GLOVE_L}"/></clipPath>
<clipPath id="${N}gr"><path d="${GLOVE_R}"/></clipPath>
</defs>
`;

// ================= BODY =================
o += `<g class="body" ${T} stroke="${O}" stroke-linejoin="round" stroke-linecap="round">
<!-- walking legs, splayed and knobbly -->
<path d="M110,282 C88,282 66,288 52,300 C42,310 37,330 35,352 C34,364 36,374 40,381 C47,372 51,360 56,346 C62,330 68,318 80,312 C92,306 106,304 118,302Z" fill="url(#${N}leg)" stroke-width="5"/>
<path d="M134,294 C118,300 104,310 96,324 C90,338 90,356 92,372 C93,378 96,381 101,381 C103,370 107,356 113,344 C119,334 129,326 142,318Z" fill="url(#${N}leg)" stroke-width="5"/>
<path d="M292,280 C316,280 338,288 352,302 C362,314 367,334 367,354 C367,366 365,374 361,381 C355,372 351,360 346,348 C339,332 331,320 319,314 C307,308 295,306 284,304Z" fill="url(#${N}leg)" stroke-width="5"/>
<path d="M268,294 C284,300 298,312 305,326 C311,340 311,358 309,372 C308,378 305,381 300,381 C298,370 294,356 288,346 C282,336 272,328 260,320Z" fill="url(#${N}leg)" stroke-width="5"/>
<g stroke="none">
<path d="M58,344 C62,328 70,318 82,312 L74,322 C68,330 64,340 60,352Z M108,344 C114,334 124,326 136,320 L124,332 C118,338 112,346 108,356Z M346,348 C340,332 332,320 320,314 L334,316 C344,326 350,338 352,352Z M290,346 C284,336 274,328 262,320 L276,322 C286,330 292,340 296,352Z" fill="#6b4a7a" opacity=".45"/>
<path d="M56,300 C48,312 44,328 42,344 C46,330 52,316 62,306Z M100,322 C94,334 94,350 95,364 C98,350 102,338 108,328Z M300,296 C320,298 340,306 350,318 C340,304 322,296 300,294Z M276,302 C288,310 298,320 302,332 C300,318 290,306 278,300Z" fill="#f4c98a" opacity=".55"/>
</g>
<path d="M48,310 C56,318 60,324 62,332 M98,330 C104,334 108,340 110,346 M354,310 C346,318 342,324 340,332 M302,330 C296,334 292,340 290,346" fill="none" stroke-width="3"/>
<path d="M38,336 l-7,-3 M42,358 l-7,0 M92,350 l-7,-2 M368,336 l7,-3 M365,358 l7,0 M310,350 l7,-2" fill="none" stroke-width="2.5"/>
<!-- belly plate + cheap title belt -->
<path d="M134,286 C128,320 144,352 176,363 C192,368 214,368 230,363 C260,352 274,320 268,286Z" fill="url(#${N}belly)" stroke-width="5"/>
<path d="M232,300 C252,320 254,344 238,358 C256,352 266,330 266,300Z" fill="#a8607a" opacity=".45" stroke="none"/>
<path d="M150,344 C170,356 236,356 254,342" fill="none" stroke-width="3" opacity=".7"/>
<path d="M134,312 C170,328 234,326 268,308 L270,330 C236,348 168,350 138,334Z" fill="#673b3f" stroke-width="4"/>
<path d="M140,318 C172,332 232,330 264,314" fill="none" stroke="#a8607a" stroke-width="2.5" opacity=".8"/>
<circle cx="150" cy="328" r="3" fill="#dcbe89" stroke-width="1.5"/><circle cx="256" cy="324" r="3" fill="#dcbe89" stroke-width="1.5"/>
<path d="M178,318 C190,306 222,304 234,316 C242,326 238,344 224,350 C210,356 190,354 180,346 C170,338 170,326 178,318Z" fill="url(#${N}gold)" stroke-width="4"/>
<path d="M206,316 l4,9 l10,1 l-8,6 l3,10 l-9,-6 l-8,5 l3,-10 l-7,-6 l10,-1Z" fill="#ffd98a" stroke-width="2.2"/>
<path d="M182,322 C188,314 198,310 206,310" fill="none" stroke="#fff1c9" stroke-width="2.5" opacity=".8"/>
<path d="M222,340 C226,336 230,338 228,344" fill="none" stroke="#794b46" stroke-width="2.5"/>
<circle cx="194" cy="340" r="2.4" fill="#6f9e95" stroke="none" opacity=".8"/><circle cx="188" cy="334" r="1.6" fill="#6f9e95" stroke="none" opacity=".8"/>
<!-- arms -->
<path d="M84,262 C88,276 98,282 112,282" fill="none" stroke-width="27"/>
<path d="M84,262 C88,276 98,282 112,282" fill="none" stroke="#c9663e" stroke-width="17"/>
<path d="M318,280 C320,296 328,304 340,306" fill="none" stroke-width="27"/>
<path d="M318,280 C320,296 328,304 340,306" fill="none" stroke="#b85a3c" stroke-width="17"/>
<!-- shoulder spikes (one chipped) -->
<path d="M96,170 L66,136 C66,132 70,130 74,132 L118,156Z" fill="url(#${N}shell)" stroke-width="5"/>
<!-- eye stalks (eyes live in the face groups) -->
<path d="M150,164 C146,152 140,144 132,138 L154,124 C160,134 166,148 170,160Z" fill="#c9663e" stroke-width="5"/>
<path d="M236,158 C240,146 244,136 244,124 L268,126 C268,140 264,152 260,162Z" fill="#c9663e" stroke-width="5"/>
<path d="M141,146 C148,142 154,138 158,132 M244,142 C252,144 258,144 266,142" fill="none" stroke-width="2.5" opacity=".7"/>
<!-- carapace -->
<path d="${SHELL}" fill="url(#${N}shell)"/>
<g clip-path="url(#${N}cc)" stroke="none">
<path d="M250,320 C304,300 336,262 344,200 L400,180 L400,340 L220,340Z" fill="#6b4a7a" opacity=".42"/>
<path d="M56,250 C90,296 170,300 240,296 C290,292 330,270 346,232 L350,330 L50,330Z" fill="#4c2c39" opacity=".28"/>
<path d="M66,262 C90,292 150,302 210,300 C160,304 110,300 80,286Z" fill="#4a8a90" opacity=".5"/>
<path d="M84,206 C92,176 120,158 154,154 C188,148 214,150 228,152 C196,160 160,166 132,180 C110,192 96,210 90,228 C84,224 82,214 84,206Z" fill="#f4c98a" opacity=".55"/>
<path d="M108,182 C120,170 140,164 160,162 C140,172 126,180 116,194 C110,194 106,188 108,182Z" fill="#fff1c9" opacity=".55"/>
<path d="M276,168 C304,176 326,200 334,232 C318,214 300,196 276,184Z" fill="#f4a070" opacity=".35"/>
<path d="M130,214 C140,236 142,258 136,282 M276,212 C266,236 266,258 274,280" fill="none" stroke="#7a3330" stroke-width="3.5" opacity=".55"/>
<path d="M132,214 C142,236 144,258 138,282" fill="none" stroke="#f4c98a" stroke-width="2" opacity=".5" transform="translate(-5 0)"/>
<path d="M248,182 C260,172 280,176 284,188 C286,200 268,206 258,200 C248,196 242,188 248,182Z M146,262 C158,254 178,258 178,270 C176,282 158,284 150,278 C142,274 140,268 146,262Z M278,238 C292,232 306,242 302,256 C298,266 282,264 278,256 C274,250 274,242 278,238Z M174,160 C182,154 194,156 194,164 C192,170 180,172 174,166Z M314,196 C322,192 330,198 328,208 C324,212 316,210 314,204Z" fill="#a8403a" opacity=".3"/>
<circle cx="104" cy="214" r="6" fill="#f2a865"/><circle cx="102" cy="212" r="2.2" fill="#fff1c9" opacity=".8"/>
<circle cx="118" cy="236" r="4.5" fill="#f2a865"/><circle cx="116.5" cy="234.5" r="1.6" fill="#fff1c9" opacity=".8"/>
<circle cx="92" cy="248" r="3.5" fill="#f2a865"/>
<circle cx="168" cy="170" r="4" fill="#f2a865"/><circle cx="166.5" cy="168.5" r="1.5" fill="#fff1c9" opacity=".8"/>
<circle cx="296" cy="226" r="5" fill="#c25a3c"/><circle cx="294" cy="224" r="1.6" fill="#f4c98a" opacity=".7"/>
<circle cx="312" cy="254" r="4" fill="#c25a3c"/><circle cx="288" cy="270" r="3" fill="#c25a3c"/>
<circle cx="148" cy="200" r="2" fill="#794b46" opacity=".7"/><circle cx="160" cy="214" r="1.6" fill="#794b46" opacity=".7"/><circle cx="252" cy="206" r="2" fill="#794b46" opacity=".7"/><circle cx="240" cy="190" r="1.6" fill="#794b46" opacity=".7"/><circle cx="310" cy="236" r="2" fill="#4c2c39" opacity=".6"/><circle cx="98" cy="266" r="2.2" fill="#794b46" opacity=".6"/>
</g>
<path d="${SHELL}" fill="none" stroke-width="6"/>
<!-- dented top: crack + band-aid -->
<path d="M210,148 C216,156 226,158 236,152" fill="none" stroke-width="3"/>
<path d="M222,158 L218,170 L228,176 L222,188" fill="none" stroke-width="3"/>
<g transform="rotate(-24 224 166)">
<path d="M196,158 C196,154 198,152 202,152 L246,152 C250,152 252,154 252,158 L252,174 C252,178 250,180 246,180 L202,180 C198,180 196,178 196,174Z" fill="#e8c9a0" stroke-width="3.5"/>
<path d="M214,155 L234,155 L234,177 L214,177Z" fill="#c99f7a" stroke="none"/>
<path d="M219,161 h0 M229,161 h0 M224,166 h0 M219,171 h0 M229,171 h0" fill="none" stroke="#986951" stroke-width="2.6"/>
<path d="M200,158 L200,174 M248,158 L248,174" fill="none" stroke="#fff1c9" stroke-width="2" opacity=".7"/>
</g>
<!-- crooked busted nose -->
<path d="M180,212 C174,198 186,184 200,186 C212,180 228,188 228,202 C232,216 220,226 206,222 C194,228 178,222 180,212Z" fill="#d97a45" stroke-width="4"/>
<path d="M206,222 C220,226 232,214 228,200 C224,212 214,218 202,218Z" fill="#6b4a7a" opacity=".5" stroke="none"/>
<path d="M188,200 C190,192 198,188 206,190" fill="none" stroke="#fff1c9" stroke-width="3" opacity=".7"/>
<path d="M192,214 C194,210 198,210 198,215 M212,213 C214,209 219,210 217,216" fill="none" stroke-width="3"/>
<!-- barnacle cauliflower ear on the right shoulder -->
<path d="M282,166 C280,156 290,150 298,154 C306,150 316,156 314,166 C320,172 316,182 306,182 C300,188 288,186 286,178 C278,176 278,168 282,166Z" fill="#dcbe89" stroke-width="3.5"/>
<path d="M290,170 C290,164 296,162 300,166 C302,170 298,174 294,174Z M304,162 C306,158 310,160 310,164" fill="#6f9e95" stroke-width="2.5"/>
<path d="M286,176 C292,182 302,182 310,178" fill="none" stroke="#bfa878" stroke-width="2.5"/>
<circle cx="288" cy="160" r="2" fill="#fff1c9" stroke="none"/>
<!-- left glove (raised guard) -->
<path d="M52,236 C64,248 90,250 106,240 L110,262 C92,274 62,272 46,258Z" fill="#f1ead8" stroke-width="4.5"/>
<path d="M56,246 C70,256 92,258 108,250 M50,254 l6,-2 M104,262 l-2,8" fill="none" stroke="#bfa878" stroke-width="2.5"/>
<path d="M98,262 C102,270 100,278 94,284 C92,276 90,270 92,264Z" fill="#f1ead8" stroke-width="3"/>
<path d="${GLOVE_L}" fill="url(#${N}glove)"/>
<g clip-path="url(#${N}gl)" stroke="none">
<path d="M80,252 C108,236 124,208 124,170 L140,170 L140,260Z" fill="#3d2a48" opacity=".55"/>
<path d="M36,190 C34,166 46,146 70,140 C90,136 104,142 110,152 C92,146 70,150 56,164 C46,174 42,186 40,196Z" fill="#d6aee0" opacity=".55"/>
<path d="M48,168 C52,156 62,150 72,150 C64,156 56,164 52,174Z" fill="#fff1c9" opacity=".75"/>
</g>
<path d="${GLOVE_L}" fill="none" stroke-width="5.5"/>
<path d="M112,186 C126,182 134,194 130,208 C126,222 112,226 104,220 C100,208 104,196 112,186Z" fill="#7a5288" stroke-width="4"/>
<path d="M116,196 C122,196 124,202 122,208" fill="none" stroke="#a476ae" stroke-width="2.5"/>
<path d="M48,206 C60,216 80,220 98,214" fill="none" stroke-width="3" opacity=".8"/>
<path d="M60,226 l2,-6 M72,230 l1,-6 M84,230 l0,-6" fill="none" stroke="#d6aee0" stroke-width="2" opacity=".8"/>
<g clip-path="url(#${N}gl)"><path d="M14,182 L130,146 L136,166 L20,204Z" fill="#f1ead8" stroke-width="3"/><path d="M22,192 L132,158" fill="none" stroke="#bfa878" stroke-width="2"/><path d="M96,154 L130,146 L136,166 L104,178Z" fill="#6b4a7a" opacity=".35" stroke="none"/></g>
<!-- right glove (low hook) with a pincer poking through a split seam -->
<path d="M330,204 C320,190 318,172 326,158 C330,152 336,154 335,160 C333,172 336,186 344,198Z" fill="url(#${N}shell)" stroke-width="4.5"/>
<path d="M346,200 C350,184 360,172 374,166 C380,164 382,169 378,173 C368,180 362,192 360,204Z" fill="url(#${N}shell)" stroke-width="4.5"/>
<path d="M324,182 C324,172 326,164 330,160 M354,184 C358,178 364,172 370,170" fill="none" stroke="#fff1c9" stroke-width="2.2" opacity=".7"/>
<path d="M334,190 l-6,2 M366,186 l5,4" fill="none" stroke-width="2.5"/>
<path d="M304,284 C318,298 348,302 370,286 L372,306 C352,320 316,318 300,304Z" fill="#f1ead8" stroke-width="4.5"/>
<path d="M306,294 C322,306 350,308 370,296" fill="none" stroke="#bfa878" stroke-width="2.5"/>
<path d="M370,300 C380,306 386,316 384,326 C376,320 370,314 366,306Z" fill="#f1ead8" stroke-width="3"/>
<path d="${GLOVE_R}" fill="url(#${N}glove)"/>
<g clip-path="url(#${N}gr)" stroke="none">
<path d="M330,300 C370,290 392,250 384,210 L400,210 L400,310Z" fill="#3d2a48" opacity=".55"/>
<path d="M294,240 C294,218 308,202 330,198 C346,196 356,200 362,206 C344,204 324,208 312,220 C304,228 300,238 298,250Z" fill="#d6aee0" opacity=".55"/>
<path d="M306,222 C310,212 318,206 328,204 C320,212 314,220 310,230Z" fill="#fff1c9" opacity=".75"/>
</g>
<path d="${GLOVE_R}" fill="none" stroke-width="5.5"/>
<path d="M298,234 C284,230 276,244 280,258 C284,270 298,274 306,266 C308,254 304,242 298,234Z" fill="#7a5288" stroke-width="4"/>
<path d="M286,246 C286,252 288,258 294,262" fill="none" stroke="#a476ae" stroke-width="2.5"/>
<path d="M312,262 C328,272 352,272 372,260" fill="none" stroke-width="3" opacity=".8"/>
<path d="M340,198 C346,206 350,204 354,198" fill="none" stroke-width="3"/>
<g clip-path="url(#${N}gr)"><path d="M280,196 L394,214 L392,232 L278,214Z" fill="#f1ead8" stroke-width="3"/><path d="M280,206 L392,224" fill="none" stroke="#bfa878" stroke-width="2"/></g>
<path d="M318,272 l2,-6 M330,278 l1,-6 M344,280 l0,-6" fill="none" stroke="#d6aee0" stroke-width="2" opacity=".8"/>
</g>
`;

// ================= FACES =================
const FG = `${T} stroke="${O}" stroke-linejoin="round" stroke-linecap="round"`;

// swollen left eye (viewer's left), shared pieces
const bruise = `<path d="M106,140 C102,116 120,100 142,100 C166,100 180,118 176,140 C172,160 152,168 138,166 C118,164 108,154 106,140Z" fill="url(#${N}bruise)" stroke-width="4"/>
<path d="M114,154 C124,162 140,164 152,162" fill="none" stroke="#5a3a64" stroke-width="3" opacity=".6"/>`;
const browL = (dy) => `<path d="M94,${112+dy} C110,${96+dy} 146,${94+dy} 174,${110+dy} C178,${118+dy} 170,${122+dy} 162,${118+dy} C142,${110+dy} 120,${110+dy} 102,${120+dy} C94,${122+dy} 90,${116+dy} 94,${112+dy}Z" fill="#4c2c39" stroke-width="3.5"/>
<path d="M116,${102+dy} l4,8 M130,${99+dy} l2,8 M144,${99+dy} l0,8" fill="none" stroke-width="2.2"/>`;
const cheeks = `<path d="M118,232 C122,250 128,266 140,280 M290,226 C288,244 284,260 274,274" fill="none" stroke="#7a3330" stroke-width="3" opacity=".6"/>`;

// idle: one swollen slit, one big bloodshot glare, busted underbite
o += `<g class="face face-idle" ${FG}>
${bruise}
<path d="M116,140 C126,134 154,132 166,138 C156,146 128,148 116,140Z" fill="#f1ead8" stroke-width="3"/>
<circle cx="148" cy="140" r="3.6" fill="${O}" stroke="none"/>
<path d="M112,138 C118,116 162,112 170,136 C152,128 130,128 112,138Z" fill="#a5729f" stroke-width="3.5"/>
<path d="M124,120 C134,114 148,114 156,118" fill="none" stroke="#d6aee0" stroke-width="3" opacity=".7"/>
<path d="M116,150 C128,158 152,158 164,148" fill="none" stroke-width="3"/>
${browL(0)}
<ellipse cx="258" cy="124" rx="32" ry="30" fill="#f1ead8" stroke-width="4"/>
<path d="M230,134 l9,-2 M236,146 l8,-6 M286,134 l-8,-2 M280,148 l-6,-6" fill="none" stroke="#c8483c" stroke-width="1.6"/>
<circle cx="250" cy="134" r="8.5" fill="${O}" stroke="none"/><circle cx="247" cy="131" r="2.8" fill="#fff1c9" stroke="none"/>
<path d="M226,124 A32,30 0 0 1 284,106.5 C266,110 246,114 226,124Z" fill="#c25a3c" stroke-width="3.5"/>
<path d="M240,104 C250,98 262,96 272,98" fill="none" stroke="#f4c98a" stroke-width="2.5" opacity=".6"/>
<path d="M212,124 C224,98 266,82 302,94 C308,100 302,107 293,104 C268,96 246,106 228,127 C220,132 208,130 212,124Z" fill="#4c2c39" stroke-width="3.5"/>
<path d="M196,174 C200,166 208,164 214,168" fill="none" stroke-width="3" opacity=".7"/>
${cheeks}
<path d="M142,250 C160,240 184,236 206,237 C232,237 256,240 272,246 L272,252 C250,254 230,252 206,252 C182,252 160,254 142,254Z" fill="#3d1f2c" stroke="none"/>
<path d="M158,254 l5,-30 l14,27Z" fill="#f1ead8" stroke-width="3"/>
<path d="M163,232 l2,16" fill="none" stroke="#dcbe89" stroke-width="2.5"/>
<path d="M226,253 l1,-19 l11,-4 l4,22Z" fill="#dcbe89" stroke-width="3"/>
<path d="M196,252 l4,-11 l6,10Z" fill="#f1ead8" stroke-width="2.4"/>
<path d="M136,252 C156,256 184,252 206,252 C232,252 258,252 278,246 C284,264 260,282 210,284 C166,284 136,270 136,252Z" fill="#c98a8f" stroke-width="4.5"/>
<path d="M154,272 C180,282 236,282 262,268" fill="none" stroke="#a8607a" stroke-width="4" opacity=".7"/>
<path d="M156,262 C182,258 230,258 256,260" fill="none" stroke="#f4c0b8" stroke-width="3" opacity=".75"/>
<path d="M142,250 C160,240 184,236 206,237 C232,237 256,240 272,246" fill="none" stroke-width="4.5"/>
<path d="M140,252 C134,256 130,262 132,270 M276,248 C282,252 286,258 284,266" fill="none" stroke-width="3.5"/>
<path d="M186,294 C198,298 214,298 226,294" fill="none" stroke-width="3" opacity=".6"/>
</g>
`;

// talk: mid-swear, mouthguard on the top teeth, spit flying
o += `<g class="face face-talk" ${FG}>
${bruise}
<path d="M116,138 C126,130 156,128 168,136 C158,148 128,150 116,138Z" fill="#f1ead8" stroke-width="3"/>
<path d="M134,142 l6,-4 M158,138 l-4,4" fill="none" stroke="#c8483c" stroke-width="1.5"/>
<circle cx="150" cy="138" r="4" fill="${O}" stroke="none"/>
<path d="M112,134 C118,112 162,108 170,132 C152,124 130,124 112,134Z" fill="#a5729f" stroke-width="3.5"/>
<path d="M116,150 C128,158 152,158 164,148" fill="none" stroke-width="3"/>
${browL(-8)}
<ellipse cx="258" cy="122" rx="34" ry="32" fill="#f1ead8" stroke-width="4"/>
<path d="M228,132 l10,-2 M232,144 l8,-6 M290,134 l-9,-2 M282,148 l-6,-7 M266,92 l-1,8" fill="none" stroke="#c8483c" stroke-width="1.6"/>
<circle cx="252" cy="128" r="6" fill="${O}" stroke="none"/><circle cx="250" cy="126" r="2" fill="#fff1c9" stroke="none"/>
<path d="M225,114 A34,32 0 0 1 290,111 C268,102 246,104 225,114Z" fill="#c25a3c" stroke-width="3.5"/>
<path d="M208,110 C222,86 266,72 304,82 C310,88 306,96 296,94 C268,88 246,96 224,114 C214,118 204,116 208,110Z" fill="#4c2c39" stroke-width="3.5"/>
<path d="M196,172 C200,164 208,162 214,166 M190,180 C196,176 204,176 208,178" fill="none" stroke-width="3" opacity=".7"/>
${cheeks}
<path d="M132,236 C144,214 186,222 206,222 C230,222 266,210 280,230 C292,258 268,300 212,302 C156,304 120,272 132,236Z" fill="#c98a8f" stroke-width="4.5"/>
<path d="M144,238 C162,228 240,224 268,232 C276,258 254,290 210,290 C166,290 138,264 144,238Z" fill="#3d1f2c" stroke-width="3"/>
<path d="M146,238 C168,228 238,224 268,232 C266,246 250,250 206,250 C170,250 150,250 146,238Z" fill="#92b6a4" stroke-width="3"/>
<path d="M168,236 l2,12 M188,232 l1,16 M208,231 l0,18 M228,231 l0,17 M248,232 l-1,15" fill="none" stroke="#4a8a90" stroke-width="2.2"/>
<path d="M156,236 C176,230 220,228 250,230" fill="none" stroke="#e8f4ec" stroke-width="2.5" opacity=".8"/>
<path d="M172,282 C184,264 232,262 248,280 C232,292 188,294 172,282Z" fill="#d9737a" stroke-width="3"/>
<path d="M210,270 C208,278 210,284 212,288" fill="none" stroke-width="2.5"/>
<path d="M160,280 l5,-20 l9,18Z" fill="#f1ead8" stroke-width="2.6"/>
<path d="M246,278 l3,-12 l8,-1 l1,14Z" fill="#dcbe89" stroke-width="2.6"/>
<path d="M142,300 C170,312 248,312 276,294" fill="none" stroke="#a8607a" stroke-width="4" opacity=".6"/>
<path d="M288,222 C294,214 302,214 300,224 C298,230 290,230 288,222Z M298,246 C304,242 310,244 306,252 C303,256 297,253 298,246Z M118,224 C112,218 104,220 106,228 C108,234 116,232 118,224Z" fill="#cfe6dc" stroke-width="2.5"/>
</g>
`;

// hurt: both eyes squeezed, teeth-clenched wince, mouthguard flying out, ding star
o += `<g class="face face-hurt" ${FG}>
<path d="M104,140 C100,114 120,98 142,98 C168,98 182,118 178,140 C174,162 152,170 138,168 C116,166 106,156 104,140Z" fill="url(#${N}bruise)" stroke-width="4"/>
<path d="M118,128 L148,138 L120,150" fill="none" stroke-width="5"/>
<path d="M158,122 l10,-4 M162,154 l10,4" fill="none" stroke-width="2.5"/>
<path d="M92,122 C106,104 140,108 172,124 C176,132 168,136 160,132 C140,122 118,120 100,130 C92,132 88,126 92,122Z" fill="#4c2c39" stroke-width="3.5"/>
<path d="M226,126 C222,100 244,88 262,90 C284,92 298,108 294,128 C290,148 272,158 256,156 C238,154 228,142 226,126Z" fill="#c9663e" stroke-width="4"/>
<path d="M238,102 C248,96 262,94 272,98" fill="none" stroke="#f4c98a" stroke-width="3" opacity=".6"/>
<path d="M284,112 L250,126 L284,140" fill="none" stroke-width="5"/>
<path d="M232,112 l-7,-5 M234,142 l-8,4 M262,152 l-1,8" fill="none" stroke-width="2.5"/>
<path d="M302,104 C282,88 244,92 212,114 C210,124 218,126 226,122 C250,108 272,104 294,116 C304,116 306,108 302,104Z" fill="#4c2c39" stroke-width="3.5"/>
<path d="M196,170 C202,162 210,162 214,168 M190,180 C198,174 212,174 220,180" fill="none" stroke-width="3" opacity=".8"/>
${cheeks}
<path d="M136,248 C140,230 168,230 184,240 C198,248 214,246 228,236 C246,224 272,226 280,242 C286,256 274,268 256,264 C238,260 226,268 212,276 C192,286 168,282 152,272 C140,266 132,260 136,248Z" fill="#c98a8f" stroke-width="4.5"/>
<path d="M150,252 C162,242 176,244 186,250 C200,258 214,256 228,246 C242,236 258,236 268,246 C262,260 240,258 222,266 C204,274 180,274 164,266 C156,262 150,258 150,252Z" fill="#f1ead8" stroke-width="3"/>
<path d="M166,248 l-2,18 M182,250 l0,20 M198,256 l0,16 M214,252 l1,18 M230,244 l2,18 M248,240 l2,18 M152,256 C176,260 230,256 268,246" fill="none" stroke-width="2.5"/>
<g transform="translate(36 -126) rotate(-28 320 236)">
<path d="M296,236 C300,224 340,222 346,234 C346,246 336,250 320,250 C304,250 294,246 296,236Z" fill="#92b6a4" stroke-width="3.5"/>
<path d="M304,236 C312,232 330,232 338,236" fill="none" stroke="#e8f4ec" stroke-width="2.5"/>
<path d="M310,240 l0,7 M322,240 l0,8 M334,240 l0,7" fill="none" stroke="#4a8a90" stroke-width="2"/>
</g>
<path d="M330,132 l-10,8 M342,140 l-6,10 M318,124 l-12,4" fill="none" stroke="#fff1c9" stroke-width="3"/>
<path d="M282,236 C286,230 292,232 290,240 C288,244 282,242 282,236Z M296,250 C300,244 306,246 304,252 C302,256 296,256 296,250Z" fill="#cfe6dc" stroke-width="2.5"/>
<path d="M190,60 l6,12 l8,-10 l2,13 l12,-4 l-8,10 l10,6 l-13,2 l2,12 l-9,-8 l-8,10 l0,-13 l-12,2 l9,-9 l-9,-8 l12,1Z" fill="#ffd98a" stroke-width="2.8"/>
</g>
</svg>
`;

o = o.replace(/<!--[^>]*-->\n?/g, '');
const out = path.join(__dirname, '../../../src/art/enemies/crab.svg');
fs.writeFileSync(out, o);
console.log('wrote', out, (o.length / 1024).toFixed(1) + ' KB');
