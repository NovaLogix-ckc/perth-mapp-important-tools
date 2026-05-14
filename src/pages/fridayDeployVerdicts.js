export const NO_VERDICTS = [
  'absolutely not, mate',
  'yeah nah',
  'no chance',
  'are you having a laugh',
  'save it for Monday, legend',
  'the answer is no',
  'deploy and die',
  'not unless you fancy a weekend in the office',
  'have a beer instead',
  'even the linter is begging you not to',
  'the on-call engineer says no (it is you)',
  "you have not earned this",
  'the ghosts of past Friday deploys say no',
  'not today, not ever',
  'put the laptop down',
  'imagine the rollback. now don’t.',
  'the universe has reviewed your PR. it’s a no.',
  'go home',
  'absolutely not. it is literally Friday.',
];

export const YES_VERDICTS = [
  'send it. fortune favours the bold.',
  'ship it. the rollback button is right there.',
  'do it. document the carnage.',
  'the spirits agree. PUSH.',
  'go on then, you maniac',
  'fortune favours the reckless',
  'deploy. embrace the chaos.',
  'YES. and may god have mercy on prod.',
];

export const MAYBE_VERDICTS = [
  'ask again after lunch',
  'reply hazy, try again',
  'check the metrics first, you animal',
  'the 8-ball is on smoko',
  'concentrate and ask again',
];

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export function pickVerdict(courage, rng = Math.random) {
  const c = clamp(courage, 0, 100) / 100;
  const pYes = c * 0.25;
  const pMaybe = 0.05;
  const r = rng();
  if (r < pYes) {
    return { kind: 'yes', text: YES_VERDICTS[Math.floor(rng() * YES_VERDICTS.length)] };
  }
  if (r < pYes + pMaybe) {
    return { kind: 'maybe', text: MAYBE_VERDICTS[Math.floor(rng() * MAYBE_VERDICTS.length)] };
  }
  return { kind: 'no', text: NO_VERDICTS[Math.floor(rng() * NO_VERDICTS.length)] };
}
