import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import {
  IMAGE_FILES, JUDGMENT_SCHEMA, armOf, auditJudge, judgeArgs, judgePrompt, judgmentProblems, planTrials, prepareTrial,
  readJudgment, runBenchmark, scoreJudgments,
} from '../showcase/harness/benchmark.mjs';

// The blind benchmark (#19 v2): what each judge is given, how its answer is read back, and how the score is counted.
// No test starts a real judge; runBenchmark gets a stub session.
const showcase = fileURLToPath(new URL('../showcase/', import.meta.url));
const key = JSON.parse(readFileSync(join(showcase, 'key.json'), 'utf8')) as { assignments: Record<string, { left: string; right: string }> };
const briefIds = Object.keys(key.assignments);
const scratch = mkdtempSync(join(tmpdir(), 'wsb-benchmark-test-'));
// The judge reads its folder's path, so the trial folders need a parent that names neither arm nor the server; the
// test runner's TMPDIR may not (the local pre-push checks run under a folder named after this repository).
const neutral = mkdtempSync('/tmp/judge-test-');
afterAll(() => { rmSync(scratch, { recursive: true, force: true }); rmSync(neutral, { recursive: true, force: true }); });

type Pick = 'left' | 'right' | 'tie';
const answer = (ship: Pick, lessGeneric: Pick = ship, defects: { left?: string[]; right?: string[] } = {}) => ({
  ship: { pick: ship, confidence: 'clear', reason: 'The hero names the product.' },
  lessGeneric: { pick: lessGeneric, confidence: 'slight', reason: 'Its type is its own.' },
  defects: { left: { desktop: defects.left ?? [], phone: [] }, right: { desktop: defects.right ?? [], phone: [] } },
});
/** The side a judge sees the given arm on in a trial. */
const sideOf = (arm: string, trial: { brief: string; orientation: string }) => {
  const committed = key.assignments[trial.brief]!.left === arm ? 'left' : 'right';
  return trial.orientation === 'swapped' ? (committed === 'left' ? 'right' : 'left') : committed;
};
const stream = (dir: string, output: unknown, extra: { tools?: string[]; calls?: Array<{ name: string; input: unknown }> } = {}) => [
  { type: 'system', subtype: 'init', model: 'judge-model', claude_code_version: '9.9.9', tools: extra.tools ?? ['Read', 'StructuredOutput'], mcp_servers: [], skills: [], output_style: 'default' },
  { type: 'assistant', message: { content: (extra.calls ?? [{ name: 'Read', input: { file_path: join(dir, 'left-1440.webp') } }]).map((call, i) => ({ type: 'tool_use', id: `t${i}`, ...call })) } },
  { type: 'result', subtype: 'success', is_error: false, structured_output: output, total_cost_usd: 0.01 },
];

describe('blind benchmark: what a judge is given', () => {
  it('asks the three blind-read questions without naming either arm or the server', () => {
    const prompt = judgePrompt('/tmp/blind-judge-abc');
    expect(prompt).toContain('rather ship');
    expect(prompt).toContain('less like a generic, template-made page');
    expect(prompt).toContain('Check desktop and phone separately');
    expect(prompt).not.toMatch(/\bmcp\b|control|stylebook|\barm\b|server/i);
    expect(JSON.stringify(JUDGMENT_SCHEMA)).not.toMatch(/mcp|control/i);
  });

  it('plans every brief in both orientations for every judge in every round', () => {
    const trials = planTrials({ briefIds, judges: ['a', 'b'], rounds: 3 });
    expect(trials).toHaveLength(3 * briefIds.length * 2 * 2);
    expect(new Set(trials.map((t: { id: string }) => t.id)).size).toBe(trials.length);
    // The first round is complete before the second starts, so a run cut short stays balanced.
    expect(trials.slice(0, briefIds.length * 4).every((t: { round: number }) => t.round === 1)).toBe(true);
    for (const brief of briefIds) expect(trials.filter((t: { brief: string; orientation: string }) => t.brief === brief && t.orientation === 'swapped')).toHaveLength(6);
  });

  it('gives a judge the Read tool alone, no MCP server and none of the user settings', () => {
    const args = judgeArgs({ model: 'claude-opus-5-5', mcpConfigPath: '/tmp/out/mcp-config.json' }) as string[];
    const after = (flag: string) => args[args.indexOf(flag) + 1];
    expect(after('--model')).toBe('claude-opus-5-5');
    expect(after('--setting-sources')).toBe('project');
    expect(after('--permission-mode')).toBe('dontAsk');
    expect(after('--tools')).toBe('Read');
    expect(after('--allowedTools')).toBe('Read');
    for (const flag of ['--strict-mcp-config', '--disable-slash-commands', '--no-session-persistence']) expect(args).toContain(flag);
    expect(JSON.parse(after('--json-schema')!)).toEqual(JUDGMENT_SCHEMA);
    expect(args.join(' ')).not.toMatch(/Bash|bypassPermissions|--effort/);
    expect(judgeArgs({ model: 'm', effort: 'high', maxBudgetUsd: 1, mcpConfigPath: 'x' })).toEqual(expect.arrayContaining(['--effort', 'high', '--max-budget-usd', '1']));
  });

  it('copies the brief and the four screenshots into a fresh folder, exchanging the sides for a swapped trial', () => {
    const brief = briefIds[0]!;
    const original = prepareTrial({ brief, orientation: 'original' }, { screenshotsDir: join(showcase, 'screenshots'), briefText: 'The brief.', root: neutral });
    const swapped = prepareTrial({ brief, orientation: 'swapped' }, { screenshotsDir: join(showcase, 'screenshots'), briefText: 'The brief.', root: neutral });
    try {
      for (const dir of [original, swapped]) expect(readdirSync(dir).sort()).toEqual(['brief.txt', ...IMAGE_FILES].sort());
      const bytes = (path: string) => readFileSync(path).toString('base64');
      expect(bytes(join(original, 'left-1440.webp'))).toBe(bytes(join(showcase, 'screenshots', brief, 'left-1440.webp')));
      expect(bytes(join(swapped, 'left-1440.webp'))).toBe(bytes(join(showcase, 'screenshots', brief, 'right-1440.webp')));
      expect(bytes(join(swapped, 'right-390.webp'))).toBe(bytes(join(showcase, 'screenshots', brief, 'left-390.webp')));
      expect(readFileSync(join(original, 'brief.txt'), 'utf8')).toBe('The brief.\n');
      expect(original.startsWith(neutral)).toBe(true);
    } finally {
      for (const dir of [original, swapped]) rmSync(dir, { recursive: true, force: true });
    }
    for (const root of [join(neutral, 'web-stylebook-mcp-run'), join(neutral, 'control')]) {
      expect(() => prepareTrial({ brief, orientation: 'original' }, { screenshotsDir: join(showcase, 'screenshots'), briefText: 'x', root }), root).toThrow(/--trial-root/);
    }
  });
});

describe('blind benchmark: reading an answer back', () => {
  it('takes the structured output, or JSON in the final text, and names what an answer lacks', () => {
    expect(readJudgment(stream('/d', answer('left'))).judgment).toEqual(answer('left'));
    const fenced = [{ type: 'result', subtype: 'success', is_error: false, result: `\`\`\`json\n${JSON.stringify(answer('tie'))}\n\`\`\`` }];
    expect(readJudgment(fenced).judgment).toEqual(answer('tie'));
    expect(readJudgment([]).problems).toEqual(['the session returned no result']);
    expect(readJudgment([{ type: 'result', subtype: 'error_max_turns', is_error: true }]).problems[0]).toContain('error_max_turns');
    const broken = { ...answer('left'), ship: { pick: 'both', confidence: 'very', reason: '' } };
    expect(judgmentProblems(broken)).toEqual(['ship.pick is "both"', 'ship.confidence is "very"', 'ship.reason is empty']);
    expect(judgmentProblems({ ...answer('left'), defects: { left: { desktop: [] } } })).toContain('defects.right.phone is not a list of strings');
  });

  it('fails the audit of a session with other tools, an MCP server, or a read outside its folder', () => {
    const clean = readJudgment(stream('/tmp/j', answer('left'))).summary;
    expect(auditJudge(clean, '/tmp/j')).toEqual({ ok: true, problems: [] });
    const leaky = readJudgment(stream('/tmp/j', answer('left'), {
      tools: ['Read', 'Bash'], calls: [{ name: 'Bash', input: { command: 'ls ~' } }, { name: 'Read', input: { file_path: '/tmp/key.json' } }, { name: 'Read', input: { file_path: '/tmp/j-other/x' } }],
    })).summary;
    leaky.init.mcp_servers = [{ name: 'web-stylebook', status: 'connected' }];
    expect(auditJudge(leaky, '/tmp/j').problems).toEqual([
      'tools beyond Read were available: Bash', 'MCP servers were attached: web-stylebook', 'called Bash', 'read /tmp/key.json outside its folder', 'read /tmp/j-other/x outside its folder',
    ]);
  });
});

describe('blind benchmark: the score', () => {
  const trials = planTrials({ briefIds, judges: ['a'], rounds: 2 });
  const records = (choose: (trial: (typeof trials)[number]) => ReturnType<typeof answer>) =>
    trials.map((trial: (typeof trials)[number]) => ({ ...trial, judgment: choose(trial), audit: { ok: true, problems: [] } }));

  it('maps each pick to an arm through the orientation and key.json', () => {
    const brief = briefIds[0]!;
    const mcpSide = key.assignments[brief]!.left === 'mcp' ? 'left' : 'right';
    expect(armOf({ pick: mcpSide }, { brief, orientation: 'original' }, key.assignments)).toBe('mcp');
    expect(armOf({ pick: mcpSide }, { brief, orientation: 'swapped' }, key.assignments)).toBe('control');
    expect(armOf({ pick: 'tie' }, { brief, orientation: 'swapped' }, key.assignments)).toBe('tie');
  });

  it('scores a judge that always picks the MCP build as 1, consistent, with defects counted per arm', () => {
    const scores = scoreJudgments(records((t) => {
      const side = sideOf('mcp', t);
      return answer(side, side, { [side === 'left' ? 'right' : 'left']: ['clipped heading'] });
    }), { assignments: key.assignments, resamples: 200 });
    expect(scores.questions.ship.overall).toMatchObject({ n: trials.length, mcp: trials.length, control: 0, tie: 0, mcpPreference: 1, ci95: [1, 1] });
    expect(scores.questions.ship.consistency).toEqual({ pairs: briefIds.length * 2, consistent: briefIds.length * 2, rate: 1 });
    expect(scores.questions.ship.clear).toEqual({ mcp: trials.length, control: 0 });
    expect(scores.defects.control).toMatchObject({ withAny: trials.length, meanDesktop: 1 });
    expect(scores.defects.mcp).toMatchObject({ withAny: 0, meanDesktop: 0 });
  });

  it('turns a judge that always picks the left side into position bias, not a preference', () => {
    const scores = scoreJudgments(records(() => answer('left')), { assignments: key.assignments, resamples: 200 });
    expect(scores.questions.ship.overall.mcpPreference).toBe(0.5);
    expect(scores.questions.ship.position).toEqual({ nonTie: trials.length, left: trials.length, leftShare: 1 });
    expect(scores.questions.ship.consistency.rate).toBe(0);
    for (const brief of briefIds) expect(scores.questions.ship.byBrief[brief].mcpPreference, brief).toBe(0.5);
  });

  it('counts a tie as half, weights the briefs the same, and gives the same interval for the same seed', () => {
    // MCP wins every trial of the first brief and ties the rest.
    const choose = (t: (typeof trials)[number]) => (t.brief === briefIds[0] ? answer(sideOf('mcp', t)) : answer('tie'));
    const scores = scoreJudgments(records(choose), { assignments: key.assignments, resamples: 500 });
    expect(scores.questions.ship.overall.mcpPreference).toBe(Math.round(((1 + 0.5 * (briefIds.length - 1)) / briefIds.length) * 1000) / 1000);
    expect(scores.questions.ship.overall.ci95![0]).toBeLessThan(scores.questions.ship.overall.mcpPreference!);
    expect(scoreJudgments(records(choose), { assignments: key.assignments, resamples: 500 }).questions.ship.overall.ci95).toEqual(scores.questions.ship.overall.ci95);
    // Without a judgment or with a failed audit, a trial is reported and not counted.
    const mixed = records(choose).map((r, i) => (i === 0 ? { ...r, judgment: undefined } : i === 1 ? { ...r, audit: { ok: false, problems: ['x'] } } : r));
    expect(scoreJudgments(mixed, { assignments: key.assignments }).trials).toEqual({ recorded: trials.length, counted: trials.length - 2, failed: 1, auditFailed: 1 });
  });
});

describe('blind benchmark: a run', () => {
  it('judges each planned trial once, resumes where it stopped, and writes the scores', async () => {
    const out = join(scratch, 'run');
    const only = briefIds.slice(0, 2);
    const seen: string[] = [];
    let failFirst = true;
    const runJudge = async ({ dir, trial, args }: { dir: string; trial: { id: string; brief: string; orientation: string }; args: string[] }) => {
      seen.push(trial.id);
      expect(readdirSync(dir).sort()).toEqual(['brief.txt', ...IMAGE_FILES].sort());
      expect(args).toContain('--tools');
      if (failFirst) { failFirst = false; return { events: [], exitCode: 1, stderr: 'rate limited' }; }
      return { events: stream(dir, answer(sideOf('mcp', trial))), exitCode: 0 };
    };
    const quiet = () => {};
    const first = await runBenchmark({ rounds: 1, judges: ['judge-a'], only, out, concurrency: 2, trialRoot: neutral }, { runJudge, log: quiet });
    expect(seen).toHaveLength(4);
    expect(first.scores.trials).toEqual({ recorded: 4, counted: 3, failed: 1, auditFailed: 0 });
    // The trial without an answer runs again; the judged ones do not.
    seen.length = 0;
    const second = await runBenchmark({ rounds: 1, judges: ['judge-a'], only, out, trialRoot: neutral }, { runJudge, log: quiet });
    expect(seen).toEqual(['judge-a/r1/' + only[0] + '/original']);
    expect(second.scores.questions.ship.overall).toMatchObject({ n: 4, mcp: 4, mcpPreference: 1 });
    expect(readFileSync(join(out, 'judgments.jsonl'), 'utf8').trim().split('\n')).toHaveLength(5);
    const written = JSON.parse(readFileSync(join(out, 'scores.json'), 'utf8'));
    expect(written.meta).toMatchObject({ schema: 'webstylebook.showcase-benchmark.v1', rounds: 1, judges: ['judge-a'], briefs: 2, planned: 4, claudeVersion: '9.9.9' });
    expect(Object.keys(written.meta.images)).toEqual(only);
    expect(readFileSync(join(out, 'scores.md'), 'utf8')).toContain('| Would rather ship | 100% |');
    expect(existsSync(join(out, 'mcp-config.json'))).toBe(true);
    expect(JSON.parse(readFileSync(join(out, 'mcp-config.json'), 'utf8'))).toEqual({ mcpServers: {} });
  });

  it('plans without writing on a dry run, and rejects a brief that briefs.json does not have or a trial folder that names an arm', async () => {
    const out = join(scratch, 'dry');
    const dry = await runBenchmark({ rounds: 2, out, dryRun: true, trialRoot: neutral }, { log: () => {} });
    expect(dry).toMatchObject({ dryRun: true, planned: 2 * briefIds.length * 2 * 2, toRun: 2 * briefIds.length * 2 * 2 });
    expect(existsSync(out)).toBe(false);
    await expect(runBenchmark({ out, only: ['no-such-brief'], dryRun: true, trialRoot: neutral }, { log: () => {} })).rejects.toThrow(/no-such-brief/);
    await expect(runBenchmark({ out, rounds: 0, dryRun: true, trialRoot: neutral }, { log: () => {} })).rejects.toThrow(/--rounds/);
    await expect(runBenchmark({ out, dryRun: true, trialRoot: join(neutral, 'mcp') }, { log: () => {} })).rejects.toThrow(/--trial-root/);
  });
});
