import type { startAuth } from './anonymous';

type Wish = { id: string; body: string; nickname: string; color: number; created_at: string; counts: number[] };
type Board = {
  mine: Wish | { id: string; hidden: true } | null;
  items: (Wish & { choice: number; rank_at: string })[];
  reported_count: number;
  cursor?: { rank_at: string; id: string };
  more: boolean;
};
type Draft = Pick<Wish, 'body' | 'color' | 'nickname'>;
type Action = 'created' | 'replaced' | 'deleted';
export type WishStatus = {
  connection: string;
  board: Board | null;
  busy: boolean;
  error: string;
  created: string;
  replaced: string;
  deleted: string;
  cheer: string;
  report: string;
  notices: string;
};

const errors: Record<string,string> = {
  wish_reported: '이미 신고한 소원이에요.',
  wish_unavailable: '지금은 볼 수 없는 소원이에요.',
  wish_invalid: '응원 종류를 다시 확인해 주세요.',
  wish_auth: '익명 인증을 확인해 주세요.',
  wish_conflict: '다른 화면에서 소원이 바뀌었어요. 소원을 다시 확인해 주세요.',
  wish_rate: '잠시 쉬었다가 1분 뒤에 다시 시도해 주세요.',
  wish_nickname: '꾸미기에서 닉네임을 바꿔 주세요.',
  wish_characters: '쓸 수 없는 기호가 있어요.',
  wish_color: '메모지 색을 다시 골라 주세요.',
  wish_length: '소원은 1~20자로 적어 주세요.',
  wish_contact: '연락처나 아이디를 빼 주세요.',
  wish_rude: '다른 말로 바꿔 주세요.'
};
function explain(error: unknown) {
  const code = (error as {message?: string})?.message ?? '';
  return Object.hasOwn(errors, code) ? errors[code] : '서버 응답을 확인할 수 없어요. 다시 시도해 주세요.';
}

// Share only wish operations with the map. No session, arbitrary SQL or owner parameters.
export function createWishes(auth: ReturnType<typeof startAuth>, render: (s: WishStatus) => void) {
  const state: WishStatus = {
    connection: '미확인', board: null, busy: false, error: '',
    created: '—', replaced: '—', deleted: '—', cheer: '—', report: '—', notices: '—'
  };
  let pending: Promise<Board> | undefined;
  let writing = false;

  async function read(append = false): Promise<Board> {
    const previous = append ? state.board : null;
    const last = previous?.cursor;
    const client = await auth.authenticated();
    const { data, error } = await client.rpc('wish_board', last
      ? { p_before: last.rank_at, p_before_id: last.id } : {});
    if (error || !Array.isArray(data?.items)) throw error ?? Error();
    data.cursor = data.items.at(-1);
    if (previous) {
      // Live cheer totals can move a card across a cursor between requests.
      const seen = new Set(previous.items.map(item => item.id));
      const next = data.items.filter((item: Wish) => !seen.has(item.id));
      data.items = [...previous.items, ...next];
    }
    state.board = data;
    state.connection = '연결됨';
    state.error = '';
    return data as Board;
  }

  function refresh(append = false) {
    if (pending) return pending;
    if (writing) return Promise.reject(Error('소원을 처리하고 있어요.'));
    state.busy = true;
    render(state);
    pending = read(append).catch(error => {
      if (!append) state.board = null;
      state.connection = '조회 실패';
      state.error = explain(error);
      throw Error(state.error);
    }).finally(() => {
      pending = undefined;
      state.busy = false;
      render(state);
    });
    return pending;
  }

  async function change(expected: string | null, draft?: Draft) {
    if (writing || pending) throw Error('잠시 후 다시 시도해 주세요.');
    const action: Action = !draft ? 'deleted' : expected ? 'replaced' : 'created';
    writing = state.busy = true;
    state[action] = '요청 중';
    state.error = '';
    render(state);
    try {
      const client = await auth.authenticated();
      const { data, error } = draft
        ? await client.rpc('wish_save', { p_expected: expected, p_body: draft.body,
            p_nickname: draft.nickname, p_color: draft.color })
        : await client.rpc('wish_delete', { p_expected: expected });
      if (error || data?.action !== action || !data.id) throw error ?? Error();
      state[action] = '성공';
      // A read failure after a confirmed write must not cause a second submission.
      state.board = null;
      try { return await read(); }
      catch (e) {
        state.connection = '갱신 실패';
        state.error = explain(e);
      }
      return null;
    } catch (e) {
      state.error = explain(e);
      state[action] = state.error;
      state.connection = (e as Error)?.message?.startsWith('wish_') ? '요청 거절' : '응답 미확인';
      throw Error(state.error);
    } finally {
      writing = state.busy = false;
      render(state);
    }
  }

  async function interact(id: string, selection?: { kind: number; expected: number }) {
    if (writing || pending) throw Error('잠시 후 다시 시도해 주세요.');
    const op = selection ? 'cheer' : 'report';
    writing = state.busy = true;
    state[op] = '요청 중';
    state.error = '';
    render(state);
    try {
      const client = await auth.authenticated();
      const { data, error } = selection
        ? await client.rpc('wish_cheer', {p_wish:id, p_kind:selection.kind, p_expected:selection.expected})
        : await client.rpc('wish_report', {p_wish:id});
      if (error || data?.action !== (selection ? 'cheered' : 'reported')) throw error ?? Error();
      if (selection) {
        state.cheer = data.choice === 0 ? '취소' : selection.expected ? '변경' : '등록';
        const card = state.board?.items.find(item => item.id === id);
        if (card) Object.assign(card, {choice:data.choice, counts:data.counts});
      } else {
        state.report = '접수 · 내 피드에서 숨김';
        if (state.board) {
          state.board.items = state.board.items.filter(item => item.id !== id);
          state.board.reported_count++;
        }
      }
      state.connection = '연결됨';
      return data;
    } catch (error) {
      state[op] = state.error = explain(error);
      throw Error(state.error);
    } finally {
      writing = state.busy = false;
      render(state);
    }
  }

  type Entry = { kind: number; receipt: string };
  async function notices(show: (id:string, kinds:number[]) => boolean) {
    try {
      const client = await auth.authenticated();
      const { data, error } = await client.rpc('wish_notices');
      if (error || !Array.isArray(data?.entries)) throw error ?? Error();
      const entries: Entry[] = data.entries;
      if (entries.length && show(data.id, entries.map(e => e.kind))) {
        const ack = await client.rpc('wish_notices', {p_seen:entries.map(e => e.receipt)});
        if (ack.error || ack.data?.action !== 'seen') throw ack.error ?? Error();
        state.notices = '표시 완료 · ' + entries.length + '건 · ' + new Date().toLocaleTimeString('ko-KR');
      } else if (!data.id) state.notices = '공개 중인 내 소원 없음';
      else if (!state.notices.startsWith('표시 완료')) state.notices = entries.length ? '표시 대기' : '새 알림 없음';
      return !!data.id;
    } catch (error) {
      state.notices = explain(error);
      throw Error(state.notices);
    } finally { render(state); }
  }

  return {
    refresh, notices,
    cheer: (id:string, kind:number, expected:number) => interact(id, {kind, expected}),
    report: (id:string) => interact(id),
    save: (expected: string | null, draft: Draft) => change(expected, draft),
    remove: (id: string) => change(id)
  };
}
