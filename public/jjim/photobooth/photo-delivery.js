// Deliver the finished image itself without opening the OS share sheet.
// A browser download is a request, not proof that the file reached the Photos app.
function requestDownload(file, url) {
  const a = document.createElement('a');
  a.href = url; a.download = file.name;
  document.body.append(a);
  try { a.click(); } finally { a.remove(); }
}
function requestInstagram() {
  // Web pages cannot attach a local image to Instagram's native composer.
  // Keep the booth in its original tab and leave a manual link if navigation is blocked.
  window.open('https://www.instagram.com/', '_blank', 'noopener,noreferrer');
}
export async function deliverPhoto(file, url, {
  share = false, download = requestDownload, openInstagram = requestInstagram
} = {}) {
  if (!file || !url) return 'unavailable';
  try { download(file, url); }
  catch { return 'manual'; }
  // No await before navigation: preserve the button's transient user activation.
  if (share) {
    try { openInstagram(); return 'instagram-requested'; }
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
  if (result === 'instagram-requested' || result === 'instagram-manual')
    return '사진 다운로드를 요청했습니다. Instagram에서 다운로드한 사진을 선택해 주세요. 이동하지 않으면 Instagram 열기를 눌러 주세요.';
  if (result === 'manual')
    return '자동 다운로드를 요청하지 못했습니다. 사진을 길게 눌러 저장해 주세요.' + (share ? ' 저장 후 Instagram에서 사진을 선택해 주세요.' : '');
  return '';
}
