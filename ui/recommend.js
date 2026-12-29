// Compare within each assessment. The Rust scores have session-specific scales.
function recommendation(s, checks, history, setup, gain) {
  const [leader, next] = s.rows;
  const opponent = leader === s.base ? next : s.base;
  const index = s.pair.indexOf(leader.sens);
  const margin = leader.score - next.score;
  const repeats = leader.parts.map((score, i) => score - opponent.parts[i]);
  const verification = checks[index] - checks[1 - index];
  const accuracyLoss = (a, b) => b - a > 0.05000001;
  const lostAccuracy =
    accuracyLoss(leader.accuracy, opponent.accuracy) ||
    accuracyLoss(s.verify[index].metrics[0], s.verify[1 - index].metrics[0]);
  const modes = new Set([...s.runs, ...s.verify].map((r) => r.input));
  const declining =
    s.rows.filter(({ sens }) => {
      const [a, b] = s.runs
        .filter((r) => r.sens === sens)
        .map((r) => r.metrics);
      return accuracyLoss(b[0], a[0]) && b[1] < a[1] * 0.9;
    }).length >
    s.rows.length / 2;
  const problem =
    modes.size !== 1
      ? "Mouse input changed during testing. Restart with one capture mode."
      : declining
        ? "Speed and accuracy fell on most repeats. Take a break and retest."
        : margin < 1.5
          ? "The two leaders finished less than 1.5 points apart."
          : repeats.some((x) => x <= 0)
            ? "The leader did not win both blind comparisons."
            : verification <= 1
              ? "The leader needed more than a one-point win in verification."
              : lostAccuracy
                ? "The leader gave up more than five percentage points of accuracy."
                : "";
  const signature = JSON.stringify([setup, ...modes]);
  const prior = history
    .filter((r) => r.evidence?.signature === signature)
    .slice(0, 4);
  // Count independent decisions, never feed the pooled verdict back into history.
  const winner = problem ? null : leader.sens;
  const support = [winner, ...prior.map((r) => r.evidence.winner)].filter(
    (v) =>
      v != null &&
      (v === leader.sens ||
        (leader !== s.base &&
          v !== s.base.sens &&
          Math.sign(v - s.base.sens) === Math.sign(leader.sens - s.base.sens) &&
          Math.abs(gain(v) / gain(leader.sens) - 1) <= 0.05000001)),
  ).length;
  const total = prior.length + 1;
  const blocked =
    problem ||
    (total >= 2 && support * 2 <= total
      ? "Matching sessions disagree. Repeat the comparison before switching."
      : "");
  const conf = blocked
    ? "Low"
    : support >= 3 && support === total && margin >= 4
      ? "High"
      : "Moderate";
  const reason =
    blocked ||
    (leader === s.base
      ? "Your current setting won both repeats and verification."
      : "The leader beat your current setting twice and passed verification.");
  return {
    conf,
    best: blocked ? s.base.sens : leader.sens,
    verified: verification > 1,
    evidence: {
      signature,
      winner,
      support,
      total,
      reason,
      margin,
      repeats,
      verification,
      opponent: opponent.sens,
    },
  };
}
if (typeof module !== "undefined") module.exports = recommendation;
