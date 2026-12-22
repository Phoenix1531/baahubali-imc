// The intro shown before level 1 on a first visit (and from the menu). Narration is short on purpose:
// enough for someone who never saw the film to know who Shiva and Avantika are, then straight to the climb.
export interface Panel {
  art: string; // key in public/assets/manifest.json
  narration: string[];
  dialogue?: { who: string; line: string }[];
}

export const STORY: Panel[] = [
  {
    art: 'story-1',
    narration: [
      'Long ago, the great kingdom of Mahishmati lost its king to betrayal.',
      'Its rightful prince was only a baby.',
      'On a stormy night, the queen mother Sivagami carried him into the raging river — and held him above the water with her last breath.',
    ],
  },
  {
    art: 'story-2',
    narration: [
      'The river carried the baby to a village at the foot of an endless waterfall.',
      'A tribe found him, and a mother who had prayed for a child named him Shiva.',
      'He never learned who he really was.',
    ],
  },
  {
    art: 'story-3',
    narration: ['Every day, the boy stared up at the falling water.', 'Nobody had ever climbed it. Nobody knew what was up there.'],
    dialogue: [{ who: 'Young Shiva', line: 'One day… I will see what is above the clouds.' }],
  },
  {
    art: 'fall-bg',
    narration: ['He tried. He fell.', 'He grew up. He grew strong. He tried again.', 'He fell again. And again. And again.'],
    dialogue: [{ who: 'The village', line: 'Shiva, the mountain does not want you. Let it go.' }],
  },
  {
    art: 'story-4',
    narration: [
      'Then one day, something fell from the top of the falls: a delicate mask, carved by someone who lives up there.',
      'And for a moment, through the mist and blue butterflies, he saw her.',
    ],
    dialogue: [
      { who: 'Shiva', line: 'Who… are you?' },
      { who: 'Avantika', line: 'If you want to know — climb.' },
    ],
  },
  {
    art: 'start-bg',
    narration: ['Now Shiva has a reason. However many times he falls, he will rise.', 'Will he ever reach her?', 'Nobody knows what waits at the top.'],
    dialogue: [{ who: 'Shiva', line: 'I am coming.' }],
  },
];

const SEEN_KEY = 'level-baahubali:story-seen';

export function storySeen() {
  try {
    return localStorage.getItem(SEEN_KEY) === '1';
  } catch {
    return true; // storage blocked: don't force the intro on every visit
  }
}

export function markStorySeen() {
  try {
    localStorage.setItem(SEEN_KEY, '1');
  } catch {
    // not persisted
  }
}
