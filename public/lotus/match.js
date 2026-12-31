// Three answers in (0 root to 6 crown, null = "Not sure"), one chakra out.
// Picked twice wins; otherwise the feeling, then the body, then the water; nothing answered = Root.
const match = ([body, feeling, water]) => { const k = [body, feeling, water].filter(v => v != null); return k.find((v, i) => k.indexOf(v) !== i) ?? feeling ?? body ?? water ?? 0; };
if (typeof module !== 'undefined') module.exports = { match };
