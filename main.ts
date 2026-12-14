// Lock the Character, Lock the Look — make.fun entry program (Node 24, no deps).
//
// The deliverable is ONE reusable AI-video formula (<= 1000 characters) that
// keeps an original animated character identical across scenes/shots and the
// voice constant. Design choices, made for pairwise judging on consistency,
// voice/lip-sync, visual quality, reusability and clarity:
//
//  * A named example character (Mira, 17, bike courier) makes the identity
//    anchors concrete and checkable (mole side, clip colour, palette hexes,
//    head:body ratio), while [NAME]/[ANCHORS]/[action]/[fixed place] are
//    explicit placeholders so the same steps reuse for any story.
//  * Every mandated block carries a numeric default instead of advice:
//    4K ref sheet, 35mm/5600K shot template + negative prompt, seed 4242,
//    reference weight 0.85, LoRA/adapter 0.7, one voice profile at 150wpm,
//    mix levels in dB and -14 LUFS, 2x upscale, 24->48fps, H.264 CRF16.
//  * Numbered steps follow production order (sheet -> shot -> continuity ->
//    voice -> QC), ending in a FIX line mapping the three common failures
//    (face drift, flicker, lip-sync) to exact parameter changes.
//  * Pure ASCII, so character count == byte count under any counting method.
//  * Deterministic: no network, randomness or clock — output is a constant.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const OUTPUT_PATH = "/output/entry.txt";
const MAX_CHARACTERS = 1000;

// The chosen formula (variant A in NOTES.md). Lines are joined with "\n" and
// no trailing newline, so the printed text is exactly what lands in the file.
const FORMULA_LINES: readonly string[] = [
  "LOCK THE LOOK: [NAME]=Mira,17,bike courier; swap anchors, keep steps.",
  "1 REF SHEET 4K: front/side/back/3-4; neutral/smile/shock/angry; walk/run/sit. ANCHORS verbatim: oval face,big brown eyes,left-cheek mole,black bob+yellow star clip,teal hoodie,cream pants,red sneakers,brown sling bag,head:body1:6,#0F766E/#FACC15/#DC2626.",
  "2 SHOT:'[ANCHORS]+[action]+[fixed place],35mm eye-level medium shot,5600K,3D animation' NEG:new face/outfit,extra fingers,text,watermark.",
  "3 CONTINUITY:seed4242,image/character-ref0.85,LoRA/adapter0.7 if supported;lock wardrobe/props/background,<=1 change/shot;cut on action,match eyeline/direction,last frame=next first.",
  "4 VOICE:1 profile(girl17,pitch+2,150wpm);record first,3-5s/<=12 words/shot,viseme lip-sync;ambience-24dB,music-18dB,SFX-12dB,-14LUFS.",
  "5 QC:upscale2x 1080x1920/1920x1080,interp.24->48fps,deflicker,fix face/hands/frame;export H.264 CRF16,AAC192k.",
  "FIX:drift->ref0.9,lower motion/CFG;flicker->same seed,denoise0.35;lip-sync off->split phrases,re-time.",
];

const formula = FORMULA_LINES.join("\n");

// Hard gate from the bounty: the entry must be 1..1000 characters. Fail loudly
// rather than writing an entry that would be rejected on length alone.
const characterCount = [...formula].length;
// ASCII-only keeps character count == UTF-8 byte count, so the length gate
// passes identically however the grader counts (code points, units or bytes).
if (!/^[\x20-\x7E\n]+$/.test(formula)) {
  throw new Error("formula must be printable ASCII plus newlines");
}
if (characterCount < 1 || characterCount > MAX_CHARACTERS) {
  throw new Error(
    `formula is ${characterCount} characters; must be 1-${MAX_CHARACTERS}`,
  );
}

// Write the deliverable, creating /output when the grader image lacks it.
mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
writeFileSync(OUTPUT_PATH, formula, "utf8");

// Read-back verification: what is on disk must equal the formula exactly,
// otherwise the submission would silently differ from what was checked here.
const written = readFileSync(OUTPUT_PATH, "utf8");
if (written !== formula) {
  throw new Error("read-back mismatch: /output/entry.txt differs from formula");
}

console.log(formula);
console.log(`\n[${characterCount} characters -> ${OUTPUT_PATH}]`);
