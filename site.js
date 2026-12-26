document.querySelector('#year').textContent = new Date().getFullYear();

// Al servir los archivos fuera de Netlify, usa la portada local si falla el CDN.
const heroImage = document.querySelector('[data-image-fallback]');
const useLocalImage = () => heroImage.removeAttribute('srcset');
heroImage.addEventListener('error', useLocalImage, { once: true });

if (heroImage.complete && heroImage.naturalWidth === 0) {
  useLocalImage();
}
