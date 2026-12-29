const key = 'heritz-new-year-2027';
const today = () => new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10);
let hiddenDay;
try { hiddenDay = localStorage.getItem(key); } catch {}
if (today() < '2027-01-02' && hiddenDay !== today() && ['', '#/main', '#/main/'].includes(location.hash)) {
  document.body.insertAdjacentHTML("beforeend", `<style>
html:has(#holiday-notice[open]) { overflow: hidden; }
#holiday-notice { margin: auto; padding: 0; border: 0; max-width: none; max-height: 100dvh; width: min(540px, 92vw, calc(80dvh - 56px)); background: #171512; color: white; }
#holiday-notice img { display: block; width: 100%; height: auto; }
#holiday-notice form { display: flex; justify-content: space-between; }
#holiday-notice button { padding: 0 16px; min-height: 48px; font-size: 14px; background: none; color: inherit; cursor: pointer; border: none; }
#holiday-notice button:focus-visible { outline: 2px solid white; outline-offset: -4px; }
#holiday-notice::backdrop { background: #0009; }
</style>
<dialog id="holiday-notice" aria-label="헤리츠테일러 신정 휴무 안내">
<img width="1080" height="1350" alt="2027년 1월 1일(금)은 신정 휴무이며 1월 2일(토)부터 정상 운영합니다. 새해 복 많이 받으세요!">
<form method="dialog">
  <button value="today">오늘 하루 보지 않기</button>
  <button value="close" autofocus>닫기 ×</button>
</form>
</dialog>
`);
  const notice = document.getElementById('holiday-notice');
  const poster = notice.querySelector('img');
  notice.onclick = event => { if (event.target === notice) notice.close(); };
  notice.onclose = () => {
    if (notice.returnValue === 'today') {
      try { localStorage.setItem(key, today()); } catch {}
    }
  };
  window.addEventListener('hashchange', () => notice.remove(), {once: true});
  poster.onload = () => { if (notice.isConnected) notice.showModal(); };
  poster.src = new URL('./new-year-2027.webp', import.meta.url).href;
}
