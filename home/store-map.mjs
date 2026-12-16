const heading = document.querySelector('#directions-title');
const observer = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return;
  observer.disconnect();

  const container = document.createElement('div');
  container.className = 'store-map';
  container.setAttribute('role', 'region');
  container.setAttribute('aria-label', '헤리츠테일러 청담 매장 네이버 지도');
  heading.after(container);

  window.navermap_authFailure = () => container.remove();
  const script = document.createElement('script');
  script.onload = () => {
    if (!window.naver?.maps) return container.remove();
    const maps = window.naver.maps;
    const center = new maps.LatLng(37.5250548, 127.0452883);
    const map = new maps.Map(container, {center, zoom: 17, zoomControl: true, scrollWheel: false});
    new maps.Marker({map, position: center, title: '헤리츠테일러'});
  };
  script.src = 'https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=iqut1e165y';
  script.onerror = window.navermap_authFailure;
  document.head.append(script);
}, {rootMargin: '500px'});
observer.observe(heading);
