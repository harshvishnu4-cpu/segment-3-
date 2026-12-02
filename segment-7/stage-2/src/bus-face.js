// Facial overlay registered to the supplied 1672 × 941 bus illustration.
// Preserve the original artwork at rest; move only the lips and eyelids.
export function createBusFace(image) {
  const canvas = document.createElement('canvas');
  canvas.width = 1672;
  canvas.height = 941;
  canvas.className = image.className;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none';
  image.after(canvas);
  const ctx = canvas.getContext('2d');
  let previous = '';
  return {
    update(time, speaking, frozen, reduced) {
      const opening = speaking && !frozen ? Math.max(0, Math.round((Math.sin(time * 23) + Math.sin(time * 37) * .45) * 9 + 5)) : 0;
      const blink = !frozen && !reduced && time % 4.7 > 4.53;
      const key = `${opening}:${blink}`;
      if (previous === key || !image.complete || !image.naturalWidth) return;
      previous = key;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (opening > 1) {
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(1000, 287, 49, 23 + opening, 0, 0, Math.PI * 2);
        ctx.clip();
        // Extend the original lower lip and chin pixels down, then expose the
        // mouth cavity between the upper and lower lips.
        ctx.drawImage(image, 950, 280, 100, 45, 950, 280 + opening, 100, 45);
        ctx.fillStyle = '#51251f';
        ctx.beginPath();
        ctx.moveTo(957, 278);
        ctx.quadraticCurveTo(1000, 292, 1044, 276);
        ctx.quadraticCurveTo(1028, 291 + opening, 1000, 290 + opening);
        ctx.quadraticCurveTo(973, 290 + opening, 957, 278);
        ctx.fill();
        ctx.fillStyle = '#ffead4';
        ctx.beginPath();
        ctx.moveTo(967, 282);
        ctx.quadraticCurveTo(1000, 291, 1036, 280);
        ctx.lineTo(1032, 285);
        ctx.quadraticCurveTo(1000, 295, 972, 287);
        ctx.fill();
        ctx.restore();
      }
      if (blink) {
        for (const [x, y] of [[954, 201], [1042, 198]]) {
          const skin = ctx.createLinearGradient(0, y - 11, 0, y + 12);
          skin.addColorStop(0, '#e99352');
          skin.addColorStop(1, '#ffb875');
          ctx.fillStyle = skin;
          ctx.beginPath();
          ctx.ellipse(x, y, 24, 12, -.06, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#623723';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(x - 22, y);
          ctx.quadraticCurveTo(x, y + 11, x + 22, y - 1);
          ctx.stroke();
        }
      }
    },
  };
}
