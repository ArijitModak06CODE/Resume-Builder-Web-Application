// Heavy PDF libraries are loaded on demand (hover/focus/click) instead of at page load.
let libsPromise;
function loadPdfLibs() {
  libsPromise ||= Promise.all([
    import('https://esm.sh/html2canvas-pro@1'),
    import('https://esm.sh/jspdf@2'),
  ]).then(([h, j]) => ({ html2canvas: h.default, jsPDF: j.jsPDF }));
  libsPromise.catch(() => { libsPromise = null; });
  return libsPromise;
}

function previewInNewTab() {
  const win = window.open('', '_blank');
  if (!win) return window.ResumeApp.showToast('Please allow pop-ups to preview your resume.');
  const page = document.getElementById('resumePreview');
  if (!page) { win.close(); return; }
  const styles = [...document.querySelectorAll('link[rel="stylesheet"], style')].map(el => el.outerHTML).join('');
  win.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Resume Preview</title><base href="${document.baseURI}">${styles}</head><body class="print-mode"><div class="print-only-resume">${page.outerHTML}</div></body></html>`);
  win.document.close();
  const resume = win.document.getElementById('resumePreview');
  if (resume) resume.style.transform = 'none';
}

export function initializePdf() {
  const button = document.getElementById('downloadPdfBtn');
  const previewButton = document.getElementById('previewNewTabBtn');
  if (!button || !previewButton) return;
  previewButton.onclick = previewInNewTab;
  ['pointerenter', 'focus', 'touchstart'].forEach(evt => button.addEventListener(evt, () => { loadPdfLibs().catch(() => {}); }, { once: true, passive: true }));
  button.onclick = async () => {
    const original = button.innerHTML;
    button.disabled = true;
    button.textContent = 'Generating PDF…';
    let clone;
    try {
      const { html2canvas, jsPDF } = await loadPdfLibs();
      await document.fonts.ready;
      const source = document.getElementById('resumePreview');
      if (!source) throw new Error('Resume missing');
      clone = source.cloneNode(true);
      clone.removeAttribute('id');
      Object.assign(clone.style, { transform: 'none', position: 'absolute', top: '0', left: '-10000px', margin: '0', boxShadow: 'none', width: '794px' });
      document.body.appendChild(clone);
      await Promise.all([...clone.querySelectorAll('img')].map(img => img.decode()));
      const canvas = await html2canvas(clone, { scale: 2, useCORS: true, backgroundColor: '#ffffff', windowWidth: 1280, windowHeight: Math.max(1800, clone.scrollHeight) });
      // Keep A4 height and uniform scaling, but remove the page gutters
      // created when a tall resume fits narrower than standard A4.
      const pageHeight = 297;
      const fitScale = Math.min(210 / canvas.width, pageHeight / canvas.height);
      const width = canvas.width * fitScale;
      const height = canvas.height * fitScale;
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: [width, pageHeight] });
      pdf.addImage(canvas.toDataURL('image/jpeg', 0.97), 'JPEG', 0, 0, width, height);
      const name = window.ResumeApp.getState().personal.fullName || 'resume';
      pdf.save(`${name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'resume'}-resume.pdf`);
      window.ResumeApp.showToast('Resume PDF downloaded.');
    } catch (error) {
      console.error(error);
      window.ResumeApp.showToast("Couldn't generate the PDF. Please try again.");
    } finally {
      clone?.remove();
      button.disabled = false;
      button.innerHTML = original;
    }
  };
}