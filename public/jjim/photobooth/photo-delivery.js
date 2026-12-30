// Share the finished image itself, never a URL or a recomposed story.
// File creation happens when the result is ready, preserving click activation.
export function canSharePhoto(file, nav = navigator) {
  try {
    return !!file && typeof nav.share === 'function' &&
      typeof nav.canShare === 'function' && nav.canShare({ files: [file] });
  } catch { return false; }
}
export function isAppleMobile(nav = navigator) {
  return /iPhone|iPad|iPod/i.test(nav.userAgent || '') ||
    (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1);
}
function requestDownload(file, url) {
  const a = document.createElement('a');
  a.href = url; a.download = file.name;
  document.body.append(a);
  try { a.click(); } finally { a.remove(); }
}
export async function deliverPhoto(file, url, { share = false, nav = navigator, download = requestDownload } = {}) {
  if (!file || !url) return 'unavailable';
  // On Apple mobile, the native sheet exposes Save Image; elsewhere use download.
  if ((share || isAppleMobile(nav)) && canSharePhoto(file, nav)) {
    try { await nav.share({ files: [file] }); return 'shared'; }
    catch (error) { if (error?.name === 'AbortError') return 'cancelled'; }
  }
  try { download(file, url); return 'download-requested'; }
  catch { return 'manual'; }
}
export function photoHint(file, nav = navigator) {
  const save = isAppleMobile(nav)
    ? '사진 저장을 눌러 사진 앱에 저장하거나, 사진을 길게 눌러 저장해 주세요.'
    : '사진 저장을 누르면 완성 사진을 다운로드해요.';
  return save + (canSharePhoto(file, nav)
    ? ' 인스타그램 공유에서 Instagram을 선택해 주세요.'
    : ' 인스타그램 공유 미지원 시 사진 저장 후 앱에서 선택해 주세요.');
}
export function deliveryHint(result, share) {
  if (result === 'download-requested')
    return share ? '다운로드를 요청했어요. 저장된 사진을 Instagram에서 선택해 주세요. 저장되지 않으면 사진을 길게 눌러 저장해 주세요.'
      : '다운로드를 요청했어요. 저장되지 않으면 사진을 길게 눌러 저장해 주세요.';
  if (result === 'manual') return '사진을 길게 눌러 저장해 주세요.' + (share ? ' 저장 후 Instagram에서 사진을 선택해 주세요.' : '');
  return '';
}
