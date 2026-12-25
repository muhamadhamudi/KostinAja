export function confetti() {
  const c = ['#775537', '#FBE29D', '#C0DDDA', '#F2CBA8', '#F1F1F1'];
  for (let i = 0; i < 40; i++) {
    const e = document.createElement('i');
    e.className = 'confetti';
    e.style.cssText = `left:${50 + (Math.random() - .5) * 20}vw;background:${c[i % 5]};--x:${(Math.random() - .5) * 70}vw;--r:${Math.random() * 720}deg;animation-delay:${Math.random() * .15}s`;
    document.body.appendChild(e);
    setTimeout(() => e.remove(), 1700);
  }
}
