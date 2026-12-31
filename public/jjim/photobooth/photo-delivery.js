// Deliver the finished image itself without opening the OS share sheet.
// A browser download is a request, not proof that the file reached the Photos app.
function requestDownload(file, url) {
  const a = document.createElement('a');
  a.href = url; a.download = file.name;
  document.body.append(a);
  try { a.click(); } finally { a.remove(); }
}
function requestInstagram() {
  // Best-effort, unofficial composer deep link; app versions may handle it differently.
  // Do not redirect to the website on a timer (the user might be returning from the app).
  const nav = navigator;
  const ua = nav.userAgent || '';
  const ios = /iPhone|iPad|iPod/i.test(ua) || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1);
  if (/Android/i.test(ua)) {
    window.location.assign('intent://camera#Intent;scheme=instagram;package=com.instagram.android;end');
    return 'instagram-composer-requested';
  }
  if (ios) {
    window.location.assign('instagram://camera');
    return 'instagram-composer-requested';
  }
  // There is no reliable public web composer URL. Keep the booth's result in its tab.
  window.open('https://www.instagram.com/', '_blank', 'noopener,noreferrer');
  return 'instagram-web-requested';
}
export async function deliverPhoto(file, url, {
  share = false, download = requestDownload, openInstagram = requestInstagram
} = {}) {
  if (!file || !url) return 'unavailable';
  try { download(file, url); }
  catch { return 'manual'; }
  // No await before navigation: preserve the button's transient user activation.
  if (share) {
    try { return openInstagram(); }
    catch { return 'instagram-manual'; }
  }
  return 'download-requested';
}
export function photoHint() {
  return '사진 저장을 누르면 완성 사진을 다운로드해요. Instagram에서는 다운로드한 사진을 직접 선택해 주세요.';
}
export function deliveryHint(result, share) {
  if (result === 'download-requested')
    return '사진 다운로드를 요청했습니다. 저장되지 않으면 사진을 길게 눌러 저장해 주세요.';
  if (result === 'instagram-composer-requested')
    return '사진 다운로드를 요청했습니다. Instagram 작성 화면의 갤러리에서 다운로드한 사진을 선택해 주세요. 이동하지 않으면 Instagram 열기에서 만들기(+)를 선택해 주세요.';
  if (result === 'instagram-web-requested' || result === 'instagram-manual')
    return '사진 다운로드를 요청했습니다. Instagram에서 만들기(+)를 눌러 다운로드한 사진을 선택해 주세요. 이동하지 않으면 Instagram 열기를 눌러 주세요.';
  if (result === 'manual')
    return '자동 다운로드를 요청하지 못했습니다. 사진을 길게 눌러 저장해 주세요.' + (share ? ' 저장 후 Instagram에서 사진을 선택해 주세요.' : '');
  return '';
}
