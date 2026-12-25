import { computed } from 'vue';
import type { Ref } from 'vue';
import { otherTeam, playerName, resolveEnding, teamPlayers } from '@/services/match.service';
import { describeAngle } from '@/services/scoring.service';
import type { Match, Points } from '@/types/game';

const RESULT_TITLES: Record<Points, string> = {
  4: 'Bullseye! 4 points',
  3: 'So close: 3 points',
  2: 'On the edge: 2 points',
  0: 'Missed: no points',
};

/** Joins names the way people say them: "Ada, Bo and Cy". */
export function listNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

/** Writes the headings and prompts for each phase, so the play screen holds no wording logic. */
export function usePhaseCopy(match: Ref<Match | null>, resultShown: Ref<boolean>) {
  const isTeams = computed(() => match.value?.config.mode === 'teams');

  const psychic = computed(() =>
    match.value ? playerName(match.value.config, match.value.turn.psychicId) : '',
  );

  const teamName = computed(() =>
    match.value ? match.value.config.teamNames[match.value.turn.team] : '',
  );

  const opponents = computed(() =>
    match.value ? match.value.config.teamNames[otherTeam(match.value.turn.team)] : '',
  );

  const guessers = computed(() => {
    if (!match.value) return '';
    const { config, turn } = match.value;
    const names = teamPlayers(config, turn.team)
      .filter((player) => player.id !== turn.psychicId)
      .map((player) => player.name);
    return listNames(names);
  });

  const title = computed(() => {
    switch (match.value?.phase) {
      case 'clue':
        return `${psychic.value}, give one clue`;
      case 'guess':
        return isTeams.value ? `${teamName.value}, turn the dial` : 'Turn the dial';
      case 'bet':
        return `${opponents.value}, left or right?`;
      case 'reveal': {
        const latest = match.value.history[match.value.history.length - 1];
        return resultShown.value ? RESULT_TITLES[latest.points] : 'And it was…';
      }
      default:
        return '';
    }
  });

  const resultDetail = computed(() => {
    const current = match.value;
    if (!current || !resultShown.value) return '';
    const latest = current.history[current.history.length - 1];
    const parts = [`The target was ${lowerFirst(describeAngle(latest.target, latest.card))}.`];
    if (latest.bet) {
      if (latest.betWon) parts.push(`${opponents.value} bet ${latest.bet} and win 1 point.`);
      else if (latest.points === 4) parts.push(`A bullseye cancels ${opponents.value}’s bet.`);
      else parts.push(`${opponents.value} bet ${latest.bet}, which was wrong.`);
    }
    if (latest.bonusTurn) {
      parts.push(`${teamName.value} are still behind, so they go again.`);
    }
    return parts.join(' ');
  });

  const detail = computed(() => {
    switch (match.value?.phase) {
      case 'clue':
        return 'Think of something that belongs right where the red 4 is.';
      case 'guess':
        return `${guessers.value}: where does this belong? ${psychic.value}, not a word.`;
      case 'bet':
        return `Which side of ${teamName.value}’s needle is the target on? Get it right for 1 point.`;
      case 'reveal':
        return resultDetail.value;
      default:
        return '';
    }
  });

  const handoverNote = computed(() => {
    const current = match.value;
    if (!current) return null;
    if (current.tieBreakTurns !== null) return 'Tie-break: one more turn each.';
    const latest = current.history[current.history.length - 1];
    return latest?.bonusTurn ? `Bonus turn for ${teamName.value}` : null;
  });

  const nextLabel = computed(() => {
    const current = match.value;
    if (current?.phase !== 'reveal') return '';
    if (resolveEnding(current).finished) return 'See the results';
    const latest = current.history[current.history.length - 1];
    return latest.bonusTurn ? 'Take the bonus turn' : 'Next turn';
  });

  return { psychic, teamName, isTeams, title, detail, handoverNote, nextLabel };
}

function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}
