// Films: the bar under each film plays, pauses and shows how far along it is.
for (const film of document.querySelectorAll('.film')) {
  const video = film.querySelector('video'), bar = film.querySelector('.bar');
  const say = bar.querySelector('.say'), time = bar.querySelector('.time'), fill = bar.querySelector('.fill');
  const clock = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const toggle = () => {
    if (!video.paused) return video.pause();
    video.controls = true;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    video.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
    video.play().catch(() => { say.textContent = 'This film did not load. Try again'; });
  };
  bar.addEventListener('click', toggle);
  video.addEventListener('click', () => { if (!video.controls) toggle(); });
  video.addEventListener('play', () => {
    for (const other of document.querySelectorAll('video')) if (other !== video) other.pause();
    say.textContent = 'Pause ' + bar.dataset.title;
  });
  video.addEventListener('pause', () => { say.textContent = 'Play ' + bar.dataset.title; });
  video.addEventListener('timeupdate', () => {
    if (!video.duration) return;
    fill.style.transform = 'scaleX(' + video.currentTime / video.duration + ')';
    time.textContent = clock(video.duration - video.currentTime);
  });
}

// Photos: open large, move with the arrow keys, the buttons or a swipe.
const shots = [...document.querySelectorAll('.shot')], viewer = document.getElementById('viewer');
const big = viewer.querySelector('img'), count = viewer.querySelector('.tools span');
let at = 0;
const show = i => {
  at = (i + shots.length) % shots.length;
  big.src = shots[at].href;
  big.alt = shots[at].querySelector('img').alt;
  count.textContent = (at + 1) + ' of ' + shots.length;
};
if (viewer.showModal) {
  shots.forEach((shot, i) => shot.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    show(i);
    viewer.showModal();
  }));
  viewer.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (button && button.dataset.go) show(at + Number(button.dataset.go));
    else if (event.target !== big) viewer.close();
  });
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') show(at + 1);
    if (event.key === 'ArrowLeft') show(at - 1);
  });
  let start = null;
  viewer.addEventListener('touchstart', event => { start = event.touches.length === 1 ? event.touches[0].clientX : null; }, { passive: true });
  viewer.addEventListener('touchend', event => {
    if (start === null) return;
    const moved = event.changedTouches[0].clientX - start;
    if (Math.abs(moved) > 50) show(at + (moved < 0 ? 1 : -1));
    start = null;
  });
  viewer.addEventListener('close', () => { big.removeAttribute('src'); shots[at].focus(); });
}
