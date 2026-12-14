// Menambahkan header, breadcrumb, dan footer yang sama di semua halaman.
// Setiap halaman mengatur: data-root, data-cat (tools|games), data-no, data-title pada <body>.
(function () {
    const script = document.currentScript;
    const root = (script && script.dataset.root) || '';
    const b = document.body;
    const cat = b.dataset.cat || '';
    const no = b.dataset.no || '';
    const title = b.dataset.title || document.title;
    const catLabel = cat === 'tools' ? 'Tools' : cat === 'games' ? 'Games' : '';

    // Pada halaman yang body-nya memakai flex/grid, bungkus isinya agar header tidak ikut tata letak itu
    const display = getComputedStyle(b).display;
    if (display === 'flex' || display === 'grid') {
        const cs = getComputedStyle(b);
        const page = document.createElement('div');
        page.className = 'sa-page ' + b.className;
        page.setAttribute('style', b.getAttribute('style') || '');
        // Padding & gap body dipindah ke wrapper agar header/footer bisa selebar layar
        page.style.padding = cs.padding;
        page.style.gap = cs.gap;
        page.style.display = cs.display;
        page.style.flexDirection = cs.flexDirection;
        page.style.alignItems = cs.alignItems;
        page.style.justifyContent = cs.justifyContent;
        b.className = '';
        b.removeAttribute('style');
        b.style.padding = '0';
        b.style.gap = '0';
        b.style.display = 'block';
        while (b.firstChild) page.appendChild(b.firstChild);
        b.appendChild(page);
    }

    const header = document.createElement('header');
    header.className = 'sa-header';
    header.innerHTML = `
        <div class="sa-header-in">
            <nav class="sa-nav sa-nav-l">
                <a href="${root}index.html">Beranda</a>
                <a href="${root}index.html#tools">Tools</a>
            </nav>
            <a class="sa-brand" href="${root}index.html"><span class="sa-logo">LM</span><span>Lab Multimedia</span></a>
            <nav class="sa-nav sa-nav-r">
                <a href="${root}index.html#games">Games</a>
                <a class="sa-cta" href="${root}index.html#katalog">Semua tugas</a>
            </nav>
        </div>`;
    b.insertBefore(header, b.firstChild);

    if (catLabel) {
        const crumb = document.createElement('div');
        crumb.className = 'sa-crumb';
        crumb.innerHTML = `
            <div class="sa-crumb-in">
                <a href="${root}index.html">Beranda</a><span>/</span>
                <a href="${root}index.html#${cat === 'tools' ? 'tools' : 'games'}">${catLabel}</a><span>/</span>
                <b>${no ? 'Tugas ' + no + ' · ' : ''}${title}</b>
            </div>`;
        header.after(crumb);
    }

    const footer = document.createElement('footer');
    footer.className = 'sa-footer';
    footer.innerHTML = `
        <div class="sa-footer-in">
            <div class="sa-foot-brand"><strong>Lab Multimedia</strong><span>5 tools dan 6 games dari 11 tugas praktikum.</span></div>
            <nav class="sa-foot-nav">
                <a href="${root}index.html">Beranda</a>
                <a href="${root}index.html#tools">Tools</a>
                <a href="${root}index.html#games">Games</a>
            </nav>
        </div>`;
    b.appendChild(footer);
})();
