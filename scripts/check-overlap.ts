import { numberedEmployers, tailorLine } from "../src/lib/overlap";
import { SAMPLE_BULLETS, SAMPLE_EXPECTATION, SAMPLE_PHRASES, SAMPLE_POST } from "../src/lib/sample";

const line = tailorLine({
  postTitle: SAMPLE_POST.title,
  postingCompany: SAMPLE_POST.company,
  bullets: SAMPLE_BULLETS,
  phrases: SAMPLE_PHRASES,
});

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

if (line.score !== SAMPLE_EXPECTATION.score) fail(`score ${line.score}`);
if (line.foundCount !== SAMPLE_EXPECTATION.foundCount || line.phraseCount !== SAMPLE_EXPECTATION.phraseCount) {
  fail(`fraction ${line.foundCount}/${line.phraseCount}`);
}
if (line.found.join("|") !== SAMPLE_EXPECTATION.found.join("|")) fail(`found ${line.found.join("|")}`);
if (line.missed.join("|") !== SAMPLE_EXPECTATION.missed.join("|")) fail(`missed ${line.missed.join("|")}`);
if (line.ordered.map((bullet) => bullet.sortOrder).join(",") !== SAMPLE_EXPECTATION.order.join(",")) {
  fail(`order ${line.ordered.map((bullet) => bullet.sortOrder).join(",")}`);
}

const employers = numberedEmployers(line.body);
const allowed = new Set(SAMPLE_EXPECTATION.employers);
if (employers.length !== SAMPLE_BULLETS.length) fail(`employer lines ${employers.length}`);
if (employers.some((employer) => !allowed.has(employer))) fail(`invented employer: ${employers.join(" | ")}`);
if (employers.includes(SAMPLE_POST.company)) fail("posting company was written as an employer");
if (!line.body.includes("None were added.")) fail("draft omitted the no-invention line");

console.log(`${line.sentence} Order ${SAMPLE_EXPECTATION.order.join(",")}.`);
