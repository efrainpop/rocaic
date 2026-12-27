document.querySelector('#year').textContent = new Date().getFullYear();

// Al servir los archivos fuera de Netlify, usa la portada local si falla el CDN.
const heroImage = document.querySelector('[data-image-fallback]');
const useLocalImage = () => heroImage.removeAttribute('srcset');
heroImage.addEventListener('error', useLocalImage, { once: true });

if (heroImage.complete && heroImage.naturalWidth === 0) {
  useLocalImage();
}

// App instalable (PWA): registro del service worker y botón «Instalar app».
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    let recargandoPorActualizacion = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (recargandoPorActualizacion) return;
      recargandoPorActualizacion = true;
      window.location.reload();
    });
    navigator.serviceWorker.register('service-worker.js', { updateViaCache: 'none' })
      .then((registro) => registro.update())
      .catch(() => {});
  });
}

const installButton = document.querySelector('#install-app');
const installHelp = document.querySelector('#install-help');
const isStandalone = window.matchMedia('(display-mode: standalone)').matches
  || window.navigator.standalone === true;
const isIOS = /iphone|ipad|ipod/i.test(window.navigator.userAgent);
let deferredInstallPrompt = null;

if (installButton && !isStandalone) {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    installButton.hidden = false;
  });

  // Siempre visible: si el navegador no ofrece instalación automática
  // (p. ej. Brave), el botón muestra cómo instalar desde el menú.
  installButton.hidden = false;

  installButton.addEventListener('click', async () => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      const choice = await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      if (choice.outcome === 'accepted') installButton.hidden = true;
    } else if (installHelp) {
      installHelp.hidden = !installHelp.hidden;
    }
  });

  window.addEventListener('appinstalled', () => {
    installButton.hidden = true;
    if (installHelp) installHelp.hidden = true;
  });
}
