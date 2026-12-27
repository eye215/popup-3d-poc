import type { startAuth } from './anonymous';

type Wish = { id: string; body: string; nickname: string; color: number; created_at: string };
type Board = {
  mine: Wish | { id: string; hidden: true } | null;
  items: Wish[];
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
};

const errors: Record<string,string> = {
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

// Share only these three operations with the map. No session, arbitrary SQL or owner parameters.
export function createWishes(auth: ReturnType<typeof startAuth>, render: (s: WishStatus) => void) {
  const state: WishStatus = {
    connection: '미확인', board: null, busy: false, error: '',
    created: '—', replaced: '—', deleted: '—'
  };
  let pending: Promise<Board> | undefined;
  let writing = false;

  async function read(append = false): Promise<Board> {
    const previous = append ? state.board : null;
    const last = previous?.items.at(-1);
    const client = await auth.authenticated();
    const { data, error } = await client.rpc('wish_board', last
      ? { p_before: last.created_at, p_before_id: last.id } : {});
    if (error || !Array.isArray(data?.items)) throw error ?? Error();
    if (previous) data.items = [...previous.items, ...data.items];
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

  return {
    refresh,
    save: (expected: string | null, draft: Draft) => change(expected, draft),
    remove: (id: string) => change(id)
  };
}
