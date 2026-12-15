(() => {
    const config = {
        releasesUrl: 'https://api.github.com/repos/Jerry-s-Colonies/Jerry-s-Colonies.github.io/releases',
        tagPrefix: 'resource-packs-',
        catalogMarker: '<!-- frontier-resource-pack-catalog:',
        // A future mirror can transform a published asset URL here.
        downloadUrl: url => url
    };

    async function latestPackRelease() {
        let latest = null;
        for (let page = 1; ; page++) {
            const response = await fetch(`${config.releasesUrl}?per_page=100&page=${page}`, {
                headers: { Accept: 'application/vnd.github+json' }
            });
            if (!response.ok) throw new Error(`GitHub returned HTTP ${response.status}`);
            const releases = await response.json();
            if (!Array.isArray(releases)) throw new Error('Invalid GitHub releases response');
            for (const release of releases) {
                if (!release.draft && !release.prerelease &&
                    typeof release.tag_name === 'string' && release.tag_name.startsWith(config.tagPrefix) &&
                    (!latest || release.published_at > latest.published_at ||
                        (release.published_at === latest.published_at && release.id > latest.id))) latest = release;
            }
            if (releases.length < 100) return latest;
        }
    }

    function parseCatalog(release) {
        const body = release.body || '';
        const start = body.indexOf(config.catalogMarker);
        const end = body.indexOf(' -->', start);
        if (start < 0 || end < 0) throw new Error('Release catalog is missing');
        const catalog = JSON.parse(body.slice(start + config.catalogMarker.length, end));
        if (catalog.schema !== 1 || !catalog.packs || Array.isArray(catalog.packs) ||
            typeof catalog.packs !== 'object') throw new Error('Invalid release catalog');
        return Object.entries(catalog.packs).map(([name, pack]) => {
            if (!pack || typeof pack.version !== 'string' || typeof pack.url !== 'string') {
                throw new Error('Invalid resource pack entry');
            }
            const url = new URL(config.downloadUrl(pack.url));
            if (url.protocol !== 'https:' || !url.pathname.toLowerCase().endsWith('.mcpack')) {
                throw new Error('Invalid resource pack download URL');
            }
            return { name, version: pack.version, url: url.href };
        });
    }

    function setupPacks() {
        const list = document.getElementById('packs-list');
        const status = document.getElementById('packs-status');
        const refresh = document.getElementById('packs-refresh');
        if (!list || !status || !refresh) return;

        async function load() {
            refresh.disabled = true;
            status.textContent = 'Loading resource packs…';
            list.replaceChildren();
            try {
                const release = await latestPackRelease();
                const packs = release ? parseCatalog(release) : [];
                if (!packs.length) {
                    status.textContent = 'No resource packs are available yet. Please check back later.';
                    return;
                }
                packs.sort((a, b) => a.name.localeCompare(b.name));
                for (const pack of packs) {
                    const card = document.createElement('div');
                    card.className = 'pack-card';
                    const info = document.createElement('div');
                    const name = document.createElement('div');
                    name.className = 'pack-name';
                    name.textContent = pack.name;
                    const version = document.createElement('div');
                    version.className = 'pack-version';
                    version.textContent = `Version ${pack.version}`;
                    info.append(name, version);
                    const link = document.createElement('a');
                    link.className = 'oreui-btn oreui-btn-primary';
                    link.href = pack.url;
                    link.textContent = 'Download';
                    link.setAttribute('aria-label', `Download ${pack.name}`);
                    card.append(info, link);
                    list.append(card);
                }
                status.textContent = `${packs.length} resource pack${packs.length === 1 ? '' : 's'} available.`;
            } catch (error) {
                console.error('Unable to load resource packs:', error);
                status.textContent = 'Could not load resource packs from GitHub. Check your connection and try refresh.';
            } finally {
                refresh.disabled = false;
            }
        }
        refresh.addEventListener('click', load);
        load();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setupPacks);
    else setupPacks();
})();
