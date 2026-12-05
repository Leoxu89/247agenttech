(function () {
  function addPresentationLinks() {
    for (const nav of document.querySelectorAll('nav[aria-label="Primary"]')) {
      const item = nav.querySelector('a');
      if (!item) continue;
      const localeLabel = /[\u3400-\u9fff]/u.test(item.textContent) ? '销售方案' : 'Listing Presentation';
      const existing = nav.querySelector('a[data-listing-presentation]');
      if (existing) {
        if (existing.textContent !== localeLabel) existing.textContent = localeLabel;
        continue;
      }

      const link = document.createElement('a');
      link.href = '/leo/listing-presentation/';
      link.className = item.className;
      link.dataset.listingPresentation = '';
      link.textContent = localeLabel;
      nav.append(link);
    }
  }

  function start() {
    window.setTimeout(() => {
      addPresentationLinks();
      // The exported site's client can replace the server-rendered header during hydration.
      new MutationObserver(addPresentationLinks).observe(document, {childList: true, subtree: true, characterData: true});
    }, 600);
  }

  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, {once: true});
})();
