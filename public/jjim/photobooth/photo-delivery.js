// A download/share request cannot confirm that a photo reached the native gallery.
export function requestDownload(file, url) {
  const a = document.createElement('a');
  a.href = url; a.download = file.name;
  document.body.append(a);
  try { a.click(); } finally { a.remove(); }
}
export function deliveryPlatform(nav = navigator) {
  const ua = nav.userAgent || '';
  if (/KAKAOTALK|Instagram|FBAN|FBAV|Line\//i.test(ua)) return 'in-app';
  if (/iPhone|iPad|iPod/i.test(ua) || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1)) return 'ios';
  return /Android/i.test(ua) ? 'android' : 'desktop';
}
export function canSharePhoto(file, nav = navigator) {
  try { return !!(file && nav.share && nav.canShare?.({files:[file]})); }
  catch { return false; }
}
export async function deliverPhoto(file, url, {
  share = false, nav = navigator, download = requestDownload, preview = showDelivery
} = {}) {
  if (!file || !url) return 'unavailable';
  const platform = deliveryPlatform(nav);
  // Trigger download immediately on every platform. The browser cannot confirm
  // that this reaches Photos; the result image remains available for long press.
  if (!share) {
    try { download(file, url); return 'download-requested'; }
    catch { preview(file,url,{share,platform,nav,download}); return 'preview'; }
  }
  // There is no standard web API to target Instagram's photo picker. Native
  // file sharing is the shortest available fallback and preserves the original.
  if (canSharePhoto(file,nav)) {
    try { await nav.share({files:[file]}); return 'file-shared'; }
    catch (error) { if(error?.name==='AbortError')return 'cancelled'; }
  }
  preview(file,url,{share,platform,nav,download}); return 'preview';
}

export function photoHint() {
  return '완성 사진을 그대로 저장하거나 Instagram에서 사용할 수 있어요.';
}
export function deliveryHint(result) {
  if (result === 'download-requested') return '사진 다운로드를 요청했어요. 사진첩 또는 다운로드 폴더를 확인해 주세요. 사진첩에 없으면 완성 사진을 길게 눌러 이미지 저장을 선택해 주세요.';
  if (result === 'file-shared') return '사진 파일을 전달했어요. Instagram에서 사진 선택 및 게시를 완료해 주세요.';
  if (result === 'preview') return '원본 사진 저장 안내를 열었어요. 사진첩 저장 여부는 기기에서 확인해 주세요.';
  return '';
}
export function showDelivery(file, url, {share, platform, nav, download}) {
  document.querySelector('#photo-delivery-dialog')?.remove();
  const dialog = document.createElement('dialog');
  dialog.id = 'photo-delivery-dialog';
  dialog.setAttribute('aria-labelledby','delivery-title');
  const el = (tag, text, parent = dialog) => {
    const node = document.createElement(tag); if (text) node.textContent = text; parent.append(node); return node;
  };
  const title = el('h2', share ? 'Instagram에 사진 올리기' : '사진첩에 저장하기');
  title.id = 'delivery-title';
  const img = el('img'); img.src = url; img.alt = '프레임이 합성된 완성 사진';
  const status = el('p', platform === 'ios' || platform === 'in-app'
    ? '사진을 길게 누른 뒤 이미지 저장을 선택해 주세요. 저장 메뉴가 없으면 원본 다운로드 또는 사진 파일 전달을 이용해 주세요.'
    : '원본 사진을 다운로드하고 사진첩 또는 다운로드 폴더에서 확인해 주세요.');
  status.setAttribute('role','status');
  const actions = el('div'); actions.className = 'delivery-actions';
  const button = (label, fn) => {const b = el('button',label,actions);b.type='button';b.onclick=fn;return b;};
  button('원본 다운로드', () => {
    try { download(file,url); status.textContent = '다운로드를 요청했어요. 저장 위치를 확인해 주세요.'; }
    catch { status.textContent = '다운로드가 제한되어 있어요. 사진을 길게 눌러 저장하거나 기본 브라우저에서 열어 주세요.'; }
  });
  if (share) {
    const link = el('a','Instagram 열기',actions);
    // A public web URL is a safe fallback if the app is absent. No fake
    // composer URI, no promise of an automatic photo attachment.
    link.href = 'https://www.instagram.com/'; link.target = '_blank'; link.rel = 'noopener noreferrer';
    el('p','저장한 사진을 Instagram의 만들기(+)에서 선택해 주세요. 앱으로 이동하지 않으면 Instagram 앱을 직접 열어 주세요.');
  }
  if (canSharePhoto(file,nav)) {
    button(share ? '사진 파일 전달 (Instagram 선택)' : '사진 파일 전달 (이미지 저장 선택)', async () => {
      try {
        await nav.share({files:[file]});
        status.textContent = '사진 파일을 전달했어요. 사진첩 저장 또는 게시 여부는 해당 앱에서 확인해 주세요.';
      } catch (e) {
        if (e?.name !== 'AbortError') status.textContent = '파일 전달이 제한되어 있어요. 원본 다운로드 또는 길게 눌러 저장을 이용해 주세요.';
      }
    });
  }
  button('닫기', () => dialog.close());
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  document.body.append(dialog);
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else { dialog.setAttribute('open',''); dialog.querySelector('button:last-child').onclick=()=>dialog.remove(); }
}
