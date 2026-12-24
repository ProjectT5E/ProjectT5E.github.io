// Fills in the name, contact links and download buttons from config.js
{
  const S = window.SITE;
  document.querySelectorAll('[data-name]').forEach(e => { e.textContent = S.name; });

  const link = (text, url, cls) => {
    const a = document.createElement('a');
    a.href = url;
    a.textContent = text;
    if (cls) a.className = cls;
    return a;
  };
  const mail = subject => `mailto:${S.email}?subject=${encodeURIComponent(subject)}`;
  document.querySelectorAll('[data-links]').forEach(p => {
    p.append(link(S.email, mail(p.dataset.links), 'button'));
    for (const s of S.socials) p.append(link(s.label, s.url, 'button line'));
  });

  document.querySelectorAll('[data-download]').forEach(p => {
    const url = S.downloads[p.dataset.download];
    if (url) p.append(link('Download on Printables', url, 'button'));
    else if (p.dataset.download === 'intake') {
      const tag = document.createElement('span');
      tag.className = 'progress';
      tag.textContent = 'Download: in progress';
      p.append(tag, 'The print files will go here once the test print fits.');
    }
    else p.append(link('Email me for this scan', mail('Scan request: ' + p.parentNode.querySelector('h3').textContent)));
  });
}
