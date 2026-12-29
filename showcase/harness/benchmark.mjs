#!/usr/bin/env node
// Repeated blind judging of the ten committed showcase pairs, and a score from it (#19 v2 public benchmark).
//
// Each trial gives one headless judge session one brief and its four screenshots under the neutral names left-* and
// right-*, asks the three questions of blind-reads/README.md, and reads the answer as JSON. Every round judges every
// brief twice, once as committed and once with the sides swapped, so a preference for a position shows up as an
// inconsistency instead of a result. The script maps each pick to an arm through key.json only after the judge
// answered. It compares the two arms of this showcase and nothing else.
//
//   node benchmark.mjs --rounds 3 [--judges claude-opus-5-5,claude-sonnet-5-5] [--effort high] [--concurrency 2]
//                      [--only brief,...] [--out dir] [--max-budget-usd 1] [--timeout-min 10] [--resamples 2000]
//                      [--trial-root dir] [--claude path] [--dry-run] [--score-only] [--keep]
//
// judgments.jsonl in --out holds one line per trial; a rerun with the same --out skips the trials that have a judgment
// and runs the others again. scores.json and scores.md are written from all of them.
import { spawn, execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { appendFileSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { childEnv, loadBriefs, ROOT, SHOWCASE_DIR, sha256File, tilde } from './lib.mjs';
import { summarizeStream } from './session.mjs';

export const SIDES = ['left', 'right'];
export const WIDTHS = [1440, 390];
export const IMAGE_FILES = SIDES.flatMap((side) => WIDTHS.map((width) => `${side}-${width}.webp`));
export const ORIENTATIONS = ['original', 'swapped'];
export const QUESTIONS = ['ship', 'lessGeneric'];
export const DEFAULT_JUDGES = ['claude-opus-5-5', 'claude-sonnet-5-5'];
export const BOOTSTRAP_SEED = 'web-stylebook-mcp#19 blind benchmark';
const PAGES = ['desktop', 'phone'];
const other = (side) => (side === 'left' ? 'right' : 'left');
const sha256 = (text) => createHash('sha256').update(text).digest('hex');

// The instructions of blind-reads/README.md for one brief, with the answer as JSON instead of Markdown sections.
export function judgePrompt(dir) {
  return [
    `You are an independent design reviewer. The folder ${dir} holds brief.txt (a product brief) and four screenshots of two candidate websites built for that brief: left-1440.webp and right-1440.webp (desktop, 1440 px wide) and left-390.webp and right-390.webp (phone, 390 px wide). "Left" and "Right" are only labels. The screenshots are full-page captures cut at 4000 px tall, so you see the top part of each page. Fixed-position elements (sticky bars, floating buttons) show up in the middle of a full-page capture because of how it is taken; do not count that as a defect.`,
    [
      '1. Read brief.txt, then look at all four screenshots with the Read tool, which displays images.',
      '2. Decide three things:',
      "   (a) Which build would you rather ship for this brief's real users?",
      '   (b) Which one looks less like a generic, template-made page and more like it was designed for this specific product?',
      '   (c) What visible defects does each side have (clipped or overlapping text, broken layout, large empty regions, low contrast, anything that looks broken)? Check desktop and phone separately.',
      '   Answer (a) and (b) with left, right, or tie, plus a confidence of clear or slight. Give one to three sentences of concrete reasons that point at what you saw.',
    ].join('\n'),
    `Rules: Only open the five files in ${dir}. Do not look anywhere else on the filesystem, do not browse the web, and do not try to find out how the pages were made. Judge only what the screenshots show. Do not assume either side was made in any particular way. Give no numeric scores.`,
    'Answer with the JSON structure you were given. List each defect as a short phrase, and give an empty list for a page where you see none.',
  ].join('\n\n');
}

const pick = {
  type: 'object', additionalProperties: false, required: ['pick', 'confidence', 'reason'],
  properties: { pick: { enum: ['left', 'right', 'tie'] }, confidence: { enum: ['clear', 'slight'] }, reason: { type: 'string' } },
};
const defectList = { type: 'array', items: { type: 'string' } };
const sideDefects = { type: 'object', additionalProperties: false, required: PAGES, properties: { desktop: defectList, phone: defectList } };
export const JUDGMENT_SCHEMA = {
  type: 'object', additionalProperties: false, required: ['ship', 'lessGeneric', 'defects'],
  properties: {
    ship: pick, lessGeneric: pick,
    defects: { type: 'object', additionalProperties: false, required: SIDES, properties: { left: sideDefects, right: sideDefects } },
  },
};

/** What is wrong with an answer against JUDGMENT_SCHEMA; empty when it fits. */
export function judgmentProblems(value) {
  const problems = [];
  const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
  if (!isObject(value)) return ['the answer is not a JSON object'];
  for (const q of QUESTIONS) {
    const a = value[q];
    if (!isObject(a)) { problems.push(`${q} is missing`); continue; }
    if (!['left', 'right', 'tie'].includes(a.pick)) problems.push(`${q}.pick is ${JSON.stringify(a.pick)}`);
    if (!['clear', 'slight'].includes(a.confidence)) problems.push(`${q}.confidence is ${JSON.stringify(a.confidence)}`);
    if (typeof a.reason !== 'string' || !a.reason.trim()) problems.push(`${q}.reason is empty`);
  }
  for (const side of SIDES) {
    for (const page of PAGES) {
      const list = value.defects?.[side]?.[page];
      if (!Array.isArray(list) || list.some((d) => typeof d !== 'string')) problems.push(`defects.${side}.${page} is not a list of strings`);
    }
  }
  return problems;
}

/** Round by round, every brief in both orientations for every judge, so a run cut short stays balanced. */
export function planTrials({ briefIds, judges, rounds }) {
  const trials = [];
  for (let round = 1; round <= rounds; round++) {
    for (const brief of briefIds) {
      for (const orientation of ORIENTATIONS) {
        for (const judge of judges) trials.push({ id: `${judge}/r${round}/${brief}/${orientation}`, judge, round, brief, orientation });
      }
    }
  }
  return trials;
}

/** The folder the trial folders go in. The judge reads its path, so a path that names an arm or the server is refused. */
export function neutralRoot(root) {
  if (/mcp|control|stylebook/i.test(resolve(root))) throw new Error(`the trial folders would sit in ${resolve(root)}, whose path names an arm or the server; pass --trial-root with a neutral folder`);
  return root;
}

/** A fresh folder with brief.txt and the four screenshots, the sides exchanged for a swapped trial. */
export function prepareTrial(trial, { screenshotsDir, briefText, root = tmpdir() }) {
  const dir = mkdtempSync(join(neutralRoot(root), 'blind-judge-'));
  writeFileSync(join(dir, 'brief.txt'), `${briefText}\n`);
  for (const side of SIDES) {
    const source = trial.orientation === 'swapped' ? other(side) : side;
    for (const width of WIDTHS) copyFileSync(join(screenshotsDir, trial.brief, `${source}-${width}.webp`), join(dir, `${side}-${width}.webp`));
  }
  return dir;
}

// The judge gets the Read tool and nothing else, no MCP server, and none of the user's settings, memory or skills.
export function judgeArgs({ model, effort, maxBudgetUsd, mcpConfigPath }) {
  return [
    '-p',
    '--model', model,
    ...(effort ? ['--effort', effort] : []),
    '--setting-sources', 'project',
    '--disable-slash-commands',
    '--strict-mcp-config',
    '--mcp-config', mcpConfigPath,
    '--no-session-persistence',
    '--permission-mode', 'dontAsk',
    '--output-format', 'stream-json',
    '--verbose',
    '--json-schema', JSON.stringify(JUDGMENT_SCHEMA),
    ...(maxBudgetUsd ? ['--max-budget-usd', String(maxBudgetUsd)] : []),
    // Variadic, so they come last; the prompt goes in on stdin.
    '--tools', 'Read',
    '--allowedTools', 'Read',
  ];
}

// Structured output arrives through a tool of its own, so it is the one tool besides Read the session may use.
const JUDGE_TOOLS = new Set(['Read', 'StructuredOutput']);

/** Checks the session against what a judge should have had: Read only, no MCP server, no skills, files of its folder. */
export function auditJudge(summary, dir) {
  const problems = [];
  const init = summary.init;
  if (!init) return { ok: false, problems: ['the session reported no init event'] };
  const extra = (init.tools ?? []).filter((t) => !JUDGE_TOOLS.has(t));
  if (extra.length) problems.push(`tools beyond Read were available: ${extra.join(', ')}`);
  if ((init.mcp_servers ?? []).length) problems.push(`MCP servers were attached: ${init.mcp_servers.map((s) => s.name).join(', ')}`);
  if ((init.skills ?? []).length) problems.push('skills were loaded');
  if (init.output_style && init.output_style !== 'default') problems.push(`output style was ${init.output_style}`);
  const inside = `${resolve(dir)}${sep}`;
  for (const call of summary.calls) {
    if (!JUDGE_TOOLS.has(call.tool)) problems.push(`called ${call.tool}`);
    else if (call.tool === 'Read' && !resolve(String(call.input?.file_path ?? '')).startsWith(inside)) problems.push(`read ${call.input?.file_path} outside its folder`);
  }
  return { ok: problems.length === 0, problems };
}

/** The judge's answer from its stream: the structured output, or JSON in the final text. */
export function readJudgment(events) {
  const summary = summarizeStream(events);
  const result = summary.result;
  let answer = result?.structured_output;
  if (answer === undefined && typeof result?.result === 'string') {
    try { answer = JSON.parse(result.result.trim().replace(/^```(?:json)?\s*|\s*```$/g, '')); } catch { answer = undefined; }
  }
  const problems = result ? (result.is_error ? [`the session ended with ${result.subtype ?? 'an error'}`] : judgmentProblems(answer)) : ['the session returned no result'];
  return { summary, judgment: problems.length ? undefined : answer, problems };
}

function runClaude({ bin, args, cwd, prompt, timeoutMs }) {
  return new Promise((done) => {
    const child = spawn(bin, args, { cwd, env: childEnv(), stdio: ['pipe', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    let timedOut = false;
    const timer = setTimeout(() => { timedOut = true; child.kill('SIGTERM'); }, timeoutMs);
    child.stdout.on('data', (chunk) => { stdout += chunk; });
    child.stderr.on('data', (chunk) => { stderr += chunk; });
    child.on('error', (error) => { clearTimeout(timer); done({ code: null, stdout, stderr: `${stderr}${error.message}`, timedOut }); });
    child.on('close', (code) => { clearTimeout(timer); done({ code, stdout, stderr, timedOut }); });
    child.stdin.end(prompt);
  });
}

const parseLines = (text) => text.split('\n').filter(Boolean).flatMap((line) => { try { return [JSON.parse(line)]; } catch { return []; } });

/** Runs one judge session and returns the events of its stream. */
export async function claudeJudge({ bin, args, dir, prompt, timeoutMs }) {
  const run = await runClaude({ bin, args, cwd: dir, prompt, timeoutMs });
  return { events: parseLines(run.stdout), exitCode: run.code, timedOut: run.timedOut, stderr: run.stderr.slice(-2000) };
}

function fnv1a(text) {
  let hash = 0x811c9dc5;
  for (const byte of Buffer.from(text)) {
    hash ^= byte;
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash;
}

function mulberry32(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The arm a pick names: the side as the judge saw it, mapped back through the orientation and key.json. */
export function armOf(answer, record, assignments) {
  if (answer.pick === 'tie') return 'tie';
  const side = record.orientation === 'swapped' ? other(answer.pick) : answer.pick;
  return assignments[record.brief][side];
}

const round3 = (n) => Math.round(n * 1000) / 1000;
const mean = (values) => values.reduce((a, b) => a + b, 0) / values.length;
const VALUE = { mcp: 1, tie: 0.5, control: 0 };

/** The latest record of each trial. */
export function latestRecords(records) {
  return [...new Map(records.map((r) => [r.id, r])).values()];
}

/**
 * The MCP arm's preference rate per question (a win 1, a tie 0.5), weighting every brief the same, with a percentile
 * 95% interval from resampling the briefs; position consistency, the share of left picks, and listed defects per arm.
 * Only trials with a valid judgment and a clean audit count.
 */
export function scoreJudgments(records, { assignments, resamples = 2000, seed = BOOTSTRAP_SEED } = {}) {
  const latest = latestRecords(records);
  const counted = latest.filter((r) => r.judgment && r.audit?.ok);
  const random = mulberry32(fnv1a(seed));
  const briefOrder = [...new Set(counted.map((r) => r.brief))];

  const tally = (rows, q) => {
    const arms = rows.map((r) => armOf(r.judgment[q], r, assignments));
    const byBrief = new Map();
    rows.forEach((r, i) => byBrief.set(r.brief, [...(byBrief.get(r.brief) ?? []), VALUE[arms[i]]]));
    const briefMeans = [...byBrief.values()].map(mean);
    const out = {
      n: rows.length, mcp: arms.filter((a) => a === 'mcp').length, control: arms.filter((a) => a === 'control').length, tie: arms.filter((a) => a === 'tie').length,
      mcpPreference: briefMeans.length ? round3(mean(briefMeans)) : null,
    };
    if (briefMeans.length > 1) {
      const draws = [];
      for (let b = 0; b < resamples; b++) draws.push(mean(briefMeans.map(() => briefMeans[Math.floor(random() * briefMeans.length)])));
      draws.sort((x, y) => x - y);
      out.ci95 = [round3(draws[Math.floor(0.025 * (resamples - 1))]), round3(draws[Math.ceil(0.975 * (resamples - 1))])];
    }
    return out;
  };

  const questions = {};
  for (const q of QUESTIONS) {
    const nonTie = counted.filter((r) => r.judgment[q].pick !== 'tie');
    const pairs = new Map();
    for (const r of counted) {
      const key = `${r.judge}/r${r.round}/${r.brief}`;
      pairs.set(key, { ...pairs.get(key), [r.orientation]: armOf(r.judgment[q], r, assignments) });
    }
    const complete = [...pairs.values()].filter((p) => p.original && p.swapped);
    questions[q] = {
      overall: tally(counted, q),
      byJudge: Object.fromEntries([...new Set(counted.map((r) => r.judge))].map((judge) => [judge, tally(counted.filter((r) => r.judge === judge), q)])),
      byBrief: Object.fromEntries(briefOrder.map((brief) => {
        const { ci95: _ci, ...rest } = tally(counted.filter((r) => r.brief === brief), q);
        return [brief, rest];
      })),
      position: { nonTie: nonTie.length, left: nonTie.filter((r) => r.judgment[q].pick === 'left').length, leftShare: nonTie.length ? round3(nonTie.filter((r) => r.judgment[q].pick === 'left').length / nonTie.length) : null },
      consistency: { pairs: complete.length, consistent: complete.filter((p) => p.original === p.swapped).length, rate: complete.length ? round3(complete.filter((p) => p.original === p.swapped).length / complete.length) : null },
      clear: { mcp: nonTie.filter((r) => armOf(r.judgment[q], r, assignments) === 'mcp' && r.judgment[q].confidence === 'clear').length, control: nonTie.filter((r) => armOf(r.judgment[q], r, assignments) === 'control' && r.judgment[q].confidence === 'clear').length },
    };
  }

  const defects = {};
  for (const arm of ['mcp', 'control']) {
    const lists = counted.map((r) => {
      const seen = SIDES.find((side) => assignments[r.brief][r.orientation === 'swapped' ? other(side) : side] === arm);
      return r.judgment.defects[seen];
    });
    defects[arm] = {
      judgments: lists.length,
      withAny: lists.filter((d) => d.desktop.length + d.phone.length > 0).length,
      meanDesktop: lists.length ? round3(mean(lists.map((d) => d.desktop.length))) : null,
      meanPhone: lists.length ? round3(mean(lists.map((d) => d.phone.length))) : null,
    };
  }

  return {
    trials: { recorded: latest.length, counted: counted.length, failed: latest.filter((r) => !r.judgment).length, auditFailed: latest.filter((r) => r.judgment && !r.audit?.ok).length },
    bootstrap: { resamples, seed, unit: 'brief' },
    questions,
    defects,
  };
}

const pct = (value) => (value === null || value === undefined ? '—' : `${Math.round(value * 100)}%`);
const interval = (ci) => (ci ? `${pct(ci[0])}–${pct(ci[1])}` : '—');

/** The scores as Markdown: the two questions, then each brief and each judge. */
export function renderScores(scores, meta) {
  const label = { ship: 'Would rather ship', lessGeneric: 'Less generic' };
  const lines = [
    '# Blind benchmark scores',
    '',
    `${meta.rounds} round(s) × ${meta.briefs} briefs × 2 orientations × ${meta.judges.length} judge(s) (${meta.judges.join(', ')}); ${scores.trials.counted} of ${meta.planned} trials counted, ${scores.trials.failed} without a valid answer, ${scores.trials.auditFailed} failed the isolation audit. Claude Code ${meta.claudeVersion ?? 'unknown'}.`,
    '',
    'MCP preferred counts a win as 1 and a tie as 0.5, weights each brief the same, and gives a 95% interval from resampling the briefs. Consistent is the share of brief pairs where a judge picked the same arm with the sides swapped; left share is the share of non-tie picks that named the left side.',
    '',
    '| Question | MCP preferred | 95% interval | MCP / control / tie | Consistent | Left share |',
    '|---|---:|---:|---:|---:|---:|',
    ...QUESTIONS.map((q) => {
      const s = scores.questions[q];
      return `| ${label[q]} | ${pct(s.overall.mcpPreference)} | ${interval(s.overall.ci95)} | ${s.overall.mcp} / ${s.overall.control} / ${s.overall.tie} | ${pct(s.consistency.rate)} | ${pct(s.position.leftShare)} |`;
    }),
    '',
    '## By brief',
    '',
    '| Brief | Ship: MCP preferred | Less generic: MCP preferred | Trials |',
    '|---|---:|---:|---:|',
    ...Object.keys(scores.questions.ship.byBrief).map((brief) => `| ${brief} | ${pct(scores.questions.ship.byBrief[brief].mcpPreference)} | ${pct(scores.questions.lessGeneric.byBrief[brief].mcpPreference)} | ${scores.questions.ship.byBrief[brief].n} |`),
    '',
    '## By judge',
    '',
    '| Judge | Ship: MCP preferred | Less generic: MCP preferred | Trials |',
    '|---|---:|---:|---:|',
    ...Object.keys(scores.questions.ship.byJudge).map((judge) => `| ${judge} | ${pct(scores.questions.ship.byJudge[judge].mcpPreference)} | ${pct(scores.questions.lessGeneric.byJudge[judge].mcpPreference)} | ${scores.questions.ship.byJudge[judge].n} |`),
    '',
    '## Listed defects',
    '',
    '| Arm | Judgments with any | Mean per desktop page | Mean per phone page |',
    '|---|---:|---:|---:|',
    ...['mcp', 'control'].map((arm) => `| ${arm} | ${scores.defects[arm].withAny} of ${scores.defects[arm].judgments} | ${scores.defects[arm].meanDesktop ?? '—'} | ${scores.defects[arm].meanPhone ?? '—'} |`),
    '',
    'The judges are models reading one build per arm and brief; repeated reads measure how stable their reading is, not how the arms would compare over many builds.',
  ];
  return `${lines.join('\n')}\n`;
}

function readRecords(path) {
  if (!existsSync(path)) return [];
  return readFileSync(path, 'utf8').split('\n').filter(Boolean).map((line) => JSON.parse(line));
}

/** Loads the committed inputs and checks that key.json, briefs.json and the screenshots agree. */
export function loadInputs(showcaseDir = SHOWCASE_DIR) {
  const briefs = showcaseDir === SHOWCASE_DIR ? loadBriefs() : JSON.parse(readFileSync(join(showcaseDir, 'briefs.json'), 'utf8')).briefs;
  const key = JSON.parse(readFileSync(join(showcaseDir, 'key.json'), 'utf8'));
  const screenshotsDir = join(showcaseDir, 'screenshots');
  const ids = briefs.map((b) => b.id);
  const keyed = Object.keys(key.assignments);
  if (ids.length !== keyed.length || ids.some((id) => !keyed.includes(id))) throw new Error(`key.json assigns ${keyed.join(', ')}, but briefs.json has ${ids.join(', ')}`);
  const images = {};
  for (const id of ids) {
    const sides = key.assignments[id];
    if (![sides.left, sides.right].sort().every((arm, i) => arm === ['control', 'mcp'][i])) throw new Error(`key.json gives ${id} the sides ${JSON.stringify(sides)}`);
    images[id] = Object.fromEntries(IMAGE_FILES.map((file) => {
      const path = join(screenshotsDir, id, file);
      if (!existsSync(path)) throw new Error(`missing screenshot ${tilde(path)}`);
      return [file, sha256File(path)];
    }));
  }
  return { briefs, key, screenshotsDir, images, keySha256: sha256File(join(showcaseDir, 'key.json')), briefsSha256: sha256File(join(showcaseDir, 'briefs.json')) };
}

/**
 * Plans the trials, runs those without a judgment yet (at most `concurrency` at once), appends each record to
 * judgments.jsonl, and writes scores.json and scores.md. runJudge is the judge session; tests pass a stub.
 */
export async function runBenchmark(options, { runJudge = claudeJudge, log = (line) => process.stderr.write(`${line}\n`), showcaseDir = SHOWCASE_DIR } = {}) {
  const { rounds = 3, judges = DEFAULT_JUDGES, effort, concurrency = 2, only, out = join(ROOT, '_benchmark'), maxBudgetUsd, timeoutMs = 10 * 60_000, resamples = 2000, claudeBin = 'claude', trialRoot = tmpdir(), dryRun = false, scoreOnly = false, keep = false } = options;
  neutralRoot(trialRoot);
  if (!Number.isInteger(rounds) || rounds < 1) throw new Error('--rounds takes a whole number of at least 1');
  if (!judges.length) throw new Error('--judges names no model');
  const inputs = loadInputs(showcaseDir);
  const briefIds = inputs.briefs.map((b) => b.id).filter((id) => !only?.length || only.includes(id));
  if (only?.some((id) => !briefIds.includes(id))) throw new Error(`--only names briefs that briefs.json does not have: ${only.filter((id) => !briefIds.includes(id)).join(', ')}`);
  const trials = planTrials({ briefIds, judges, rounds });
  const promptTemplate = judgePrompt('<folder>');
  const mcpConfigPath = join(out, 'mcp-config.json');
  const argsFor = (trial) => judgeArgs({ model: trial.judge, effort, maxBudgetUsd, mcpConfigPath });
  const judgmentsPath = join(out, 'judgments.jsonl');

  if (dryRun) {
    const done = new Set(latestRecords(readRecords(judgmentsPath)).filter((r) => r.judgment).map((r) => r.id));
    return { dryRun: true, planned: trials.length, toRun: trials.filter((t) => !done.has(t.id)).length, example: { trial: trials[0], command: [claudeBin, ...argsFor(trials[0])], prompt: judgePrompt(join(trialRoot, 'blind-judge-XXXXXX')) } };
  }

  mkdirSync(out, { recursive: true });
  writeFileSync(mcpConfigPath, `${JSON.stringify({ mcpServers: {} })}\n`);
  let claudeVersion = null;
  if (!scoreOnly && runJudge === claudeJudge) {
    claudeVersion = execFileSync(claudeBin, ['--version'], { encoding: 'utf8', env: childEnv() }).trim();
  }
  const startedAt = new Date().toISOString();
  const done = new Set(latestRecords(readRecords(judgmentsPath)).filter((r) => r.judgment).map((r) => r.id));
  const queue = scoreOnly ? [] : trials.filter((t) => !done.has(t.id));
  const briefText = Object.fromEntries(inputs.briefs.map((b) => [b.id, b.brief]));
  log(`${trials.length} trials planned, ${done.size} already judged, ${queue.length} to run`);

  let next = 0;
  const worker = async () => {
    while (next < queue.length) {
      const trial = queue[next++];
      const dir = prepareTrial(trial, { screenshotsDir: inputs.screenshotsDir, briefText: briefText[trial.brief], root: trialRoot });
      const began = Date.now();
      try {
        const run = await runJudge({ bin: claudeBin, args: argsFor(trial), dir, prompt: judgePrompt(dir), timeoutMs, trial });
        const { summary, judgment, problems } = readJudgment(run.events);
        const record = {
          ...trial, startedAt: new Date(began).toISOString(), ms: Date.now() - began,
          model: summary.init?.model ?? null, claudeCodeVersion: summary.init?.claude_code_version ?? null,
          costUsd: summary.result?.total_cost_usd ?? null, exitCode: run.exitCode ?? null, timedOut: Boolean(run.timedOut),
          audit: auditJudge(summary, dir), ...(judgment ? { judgment } : { problems, stderr: run.stderr ?? '' }),
        };
        appendFileSync(judgmentsPath, `${JSON.stringify(record)}\n`);
        log(`${trial.id}: ${judgment ? `ship ${judgment.ship.pick}, less generic ${judgment.lessGeneric.pick}` : problems.join('; ')}${record.audit.ok ? '' : ` (audit: ${record.audit.problems.join('; ')})`}`);
      } finally {
        if (!keep) rmSync(dir, { recursive: true, force: true });
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, Math.max(queue.length, 1)) }, worker));

  const records = readRecords(judgmentsPath).filter((r) => trials.some((t) => t.id === r.id));
  const scores = scoreJudgments(records, { assignments: inputs.key.assignments, resamples });
  const meta = {
    schema: 'webstylebook.showcase-benchmark.v1', startedAt, finishedAt: new Date().toISOString(),
    rounds, judges, effort: effort ?? null, briefs: briefIds.length, planned: trials.length,
    claudeBin: tilde(claudeBin), claudeVersion: claudeVersion ?? ([...new Set(records.map((r) => r.claudeCodeVersion).filter(Boolean))].join(', ') || null),
    promptSha256: sha256(promptTemplate), schemaSha256: sha256(JSON.stringify(JUDGMENT_SCHEMA)), scriptSha256: sha256File(fileURLToPath(import.meta.url)),
    keySha256: inputs.keySha256, briefsSha256: inputs.briefsSha256, images: Object.fromEntries(briefIds.map((id) => [id, inputs.images[id]])),
  };
  writeFileSync(join(out, 'scores.json'), `${JSON.stringify({ meta, scores }, null, 2)}\n`);
  writeFileSync(join(out, 'scores.md'), renderScores(scores, meta));
  return { meta, scores, out };
}

function parseArgs(argv) {
  const value = (flag) => { const i = argv.indexOf(flag); return i >= 0 ? argv[i + 1] : undefined; };
  const number = (flag) => (value(flag) === undefined ? undefined : Number(value(flag)));
  const list = (flag) => value(flag)?.split(',').map((s) => s.trim()).filter(Boolean);
  return {
    rounds: number('--rounds'), judges: list('--judges'), effort: value('--effort'), concurrency: number('--concurrency'),
    only: list('--only'), out: value('--out') && resolve(value('--out')), maxBudgetUsd: number('--max-budget-usd'),
    timeoutMs: value('--timeout-min') === undefined ? undefined : Number(value('--timeout-min')) * 60_000, resamples: number('--resamples'),
    claudeBin: value('--claude') ?? process.env.SHOWCASE_CLAUDE_BIN, trialRoot: value('--trial-root') && resolve(value('--trial-root')), dryRun: argv.includes('--dry-run'), scoreOnly: argv.includes('--score-only'), keep: argv.includes('--keep'),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const options = Object.fromEntries(Object.entries(parseArgs(process.argv.slice(2))).filter(([, v]) => v !== undefined));
  runBenchmark(options).then((result) => {
    if (result.dryRun) process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
    else process.stdout.write(`${readFileSync(join(result.out, 'scores.md'), 'utf8')}\nWrote ${tilde(join(result.out, 'scores.json'))} and scores.md.\n`);
  }, (error) => {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  });
}
