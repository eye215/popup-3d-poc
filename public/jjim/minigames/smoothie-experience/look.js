// The visitor's look for the popup: top, bottom and sheep-cap towel. Chosen in the opening and worn
// again by the character that holds the smoothie. Kept apart from jjimjiljung's own outfit save
// (same origin on Pages), so dressing up here never changes the towels collected there.
const KEY = 'jjimjiljung-popup-look';
const HEX = /^#[0-9a-f]{6}$/;

export const CHOICES = {
  top: [['딸기우유', '#f3a3b8'], ['바나나', '#f5d67c'], ['딸기', '#e8697f'], ['크림', '#fbf3e6'], ['라벤더', '#c4a8e0'], ['민트', '#a9d6bd'], ['하늘', '#a5cbee'], ['코코아', '#b98e77']],
  bottom: [['크림', '#fbf0dc'], ['바나나', '#f7e09c'], ['딸기우유', '#f7c6d3'], ['라벤더', '#d9c8ec'], ['민트', '#c6e2d1'], ['하늘', '#c5dcf2'], ['코코아', '#cfae9a'], ['베리', '#d9808f']],
  towel: [['없음', null], ['아이보리', '#fff2db'], ['딸기우유', '#f6b9c9'], ['딸기', '#ee8093'], ['바나나', '#f6dc8b'], ['라벤더', '#cdb9ec'], ['민트', '#a8e1cf'], ['하늘', '#a8d3f1']]
};
export const DEFAULT_LOOK = Object.freeze({ top: '#f3a3b8', bottom: '#fbf0dc', towel: '#fff2db', cap: true });

export function loadLook() {
  try {
    const o = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (o && HEX.test(o.top) && HEX.test(o.bottom) && HEX.test(o.towel)) return { top: o.top, bottom: o.bottom, towel: o.towel, cap: !!o.cap };
  } catch { /* private mode */ }
  return null;
}
export function saveLook(look) { try { localStorage.setItem(KEY, JSON.stringify(look)); } catch { /* private mode */ } }

const any = list => list[Math.floor(Math.random() * list.length)][1];
export function randomLook(prev) {
  let next;
  do { const towel = any(CHOICES.towel); next = { top: any(CHOICES.top), bottom: any(CHOICES.bottom), towel: towel || DEFAULT_LOOK.towel, cap: !!towel }; }
  while (prev && next.top === prev.top && next.bottom === prev.bottom);
  return next;
}
