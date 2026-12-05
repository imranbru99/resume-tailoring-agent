import type { LineBullet, LineResult } from "@/lib/types";

export function splitPhrases(raw: string) {
  const seen = new Set<string>();
  const phrases: string[] = [];
  for (const line of raw.split(/\r?\n/)) {
    const phrase = line.trim().replace(/\s+/g, " ");
    if (!phrase) continue;
    const key = phrase.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    phrases.push(phrase);
  }
  return phrases;
}

export function phraseInBullet(text: string, phrase: string) {
  return text.toLowerCase().includes(phrase.toLowerCase());
}

export function overlapScore(foundCount: number, phraseCount: number) {
  if (phraseCount <= 0) return 0;
  return Math.round((foundCount / phraseCount) * 100);
}

export function overlapSentence(foundCount: number, phraseCount: number, score: number) {
  if (phraseCount <= 0) return "Overlap 0%. The post has no required phrases.";
  return `Overlap ${score}%. ${foundCount} of ${phraseCount} required phrases. round(${foundCount} / ${phraseCount} * 100) = ${score}.`;
}

export function tailorLine(input: {
  postTitle: string;
  postingCompany: string;
  bullets: LineBullet[];
  phrases: string[];
}): LineResult {
  const phrases = splitPhrases(input.phrases.join("\n"));
  const bullets = input.bullets
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id));

  const found = phrases.filter((phrase) => bullets.some((bullet) => phraseInBullet(bullet.text, phrase)));
  const missed = phrases.filter((phrase) => !found.includes(phrase));
  const foundCount = found.length;
  const phraseCount = phrases.length;
  const score = overlapScore(foundCount, phraseCount);

  const decorated = bullets.map((bullet) => ({
    ...bullet,
    matched: phrases.filter((phrase) => phraseInBullet(bullet.text, phrase)),
  }));
  const ordered = [
    ...decorated.filter((bullet) => bullet.matched.length > 0),
    ...decorated.filter((bullet) => bullet.matched.length === 0),
  ];

  const lines = [
    `Tailored line for ${input.postTitle}`,
    `Posting company: ${input.postingCompany}`,
    overlapSentence(foundCount, phraseCount, score),
    "Employers below are copied from stored bullets. None were added.",
    "",
  ];

  if (ordered.length === 0) {
    lines.push("No stored bullets were active, so the draft has no employer lines.");
  }

  ordered.forEach((bullet, index) => {
    const matchLine = bullet.matched.length
      ? `Matched: ${bullet.matched.join("; ")}.`
      : "No required phrase in this bullet.";
    lines.push(`${index + 1}. ${bullet.employer} — ${bullet.roleTitle}`);
    lines.push(bullet.text);
    lines.push(matchLine);
    lines.push("");
  });

  return {
    ordered,
    found,
    missed,
    foundCount,
    phraseCount,
    score,
    body: lines.join("\n").trim(),
    sentence: overlapSentence(foundCount, phraseCount, score),
  };
}

export function numberedEmployers(body: string) {
  return body
    .split("\n")
    .filter((line) => /^\d+\. /.test(line))
    .map((line) => line.replace(/^\d+\. /, "").split(" — ")[0] ?? "");
}
