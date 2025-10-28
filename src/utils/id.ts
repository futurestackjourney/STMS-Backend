export function generate16DigitId() {
  // 16-digit numeric string
  let out = "";
  for (let i = 0; i < 16; i++) out += Math.floor(Math.random() * 10);
  return out;
}
