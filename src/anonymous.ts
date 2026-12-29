import { validProject, publicKey } from './public-config';
import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export type Status = {
  connection: string;
  response: string;
  auth: string;
  id: string;
  session: string;
  time: string;
  error: string;
  busy: boolean;
};

function message(error: any) {
  if (error?.status === 429) return '요청 한도를 초과했습니다. 잠시 후 다시 시도하세요.';
  if (error?.code === 'anonymous_provider_disabled') return '익명 로그인이 비활성화되어 있습니다.';
  if (error?.code === 'captcha_failed') return 'CAPTCHA 확인이 필요합니다.';
  if (error?.status === 401 || error?.status === 403) return '공개 키 또는 세션을 확인하세요.';
  return '인증을 확인하지 못했습니다. 네트워크를 확인하고 다시 시도하세요.';
}

// The SDK stays within the bundled services. Never put the session on village,
// in an event payload, or in an error message.
export function startAuth(render: (status: Status) => void) {
  const status: Status = {
    connection: '확인 중', response: '응답 대기', auth: '미확인', id: '—',
    session: '미확인', time: '—', error: '', busy: false
  };
  let client: ReturnType<typeof create> | undefined;
  let pending: Promise<void> | undefined;
  let lastId = '';
  function create() {
    const supabase = createClient(url, key, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
      global: {
        fetch: async (input, init) => {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 12000);
          try {
            const response = await fetch(input, { ...init, signal: controller.signal });
            if (response.url.includes('/auth/v1/')) status.response = 'HTTP ' + response.status;
            return response;
          } finally {
            clearTimeout(timer);
          }
        }
      }
    });
    supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT' || event === 'TOKEN_REFRESHED') {
        if (!session) {
          Object.assign(status, {auth: '세션 종료', id: '—', session: '만료', connection: '재확인 필요'});
        } else if (session.user.id === lastId) {
          status.session = '자동 갱신됨';
        }
        status.time = new Date().toLocaleString('ko-KR');
        render(status);
      }
    });
    return supabase;
  }

  async function verify() {
    if (!validProject(url) || !publicKey(key)) {
      status.error = 'Supabase 공개 설정이 없거나 올바르지 않습니다.';
      throw Error();
    }
    client ??= create();
    const { auth } = client;
    const restored = await auth.getSession();
    if (restored.error) throw restored.error;
    const previous = restored.data.session;
    if (!previous) {
      const signup = await auth.signInAnonymously();
      if (signup.error) throw signup.error;
      if (!signup.data.session) throw Error();
    }
    // getSession alone only proves local storage. getUser actually queries Auth.
    const { data, error } = await auth.getUser();
    if (error) throw error;
    const user = data.user;
    if (!user || (previous && user.id !== previous.user.id)) throw Error();
    status.id = lastId = user.id;
    status.auth = user.is_anonymous ? '익명 인증 완료' : '기존 일반 사용자';
    status.connection = '연결됨';
    status.session = previous ? '기존 세션 복원' : '신규 세션';
  }

  function retry() {
    if (pending) return pending;
    Object.assign(status, {busy: true, connection: '확인 중', auth: '미확인', id: '—',
      response: '응답 대기', session: '미확인', error: ''});
    render(status);
    // Re-read storage after the other tab has finished creating the first user.
    pending = (navigator.locks ? navigator.locks.request('laneige:auth', verify).then(() => undefined) : verify())
      .catch(error => {
        status.connection = '인증 실패';
        status.error ||= message(error);
        if (status.response === '응답 대기') status.response = '응답 없음';
      })
      .finally(() => {
        pending = undefined;
        status.busy = false;
        status.time = new Date().toLocaleString('ko-KR');
        render(status);
      });
    return pending;
  }
  window.addEventListener('online', () => { if (status.error) void retry(); });
  void retry();
  async function authenticated() {
    if (pending) await pending;
    else if (status.error || status.id === '—') await retry();
    if (!client || status.error || status.id === '—') throw Error('wish_auth');
    const { data, error } = await client.auth.getSession();
    if (error || !data.session || data.session.user.id !== status.id || !data.session.user.is_anonymous)
      throw Error('wish_auth');
    return client;
  }
  return { retry, authenticated };
}
