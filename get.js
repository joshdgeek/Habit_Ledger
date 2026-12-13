async function getYtThumbnails(url) {
    const match = url.match(
        /(?:youtube\.com\/(?:watch\?.*v=|shorts\/|embed\/|v\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
    );
    if (!match) {
        console.warn('Could not find a valid 11-character YouTube video ID in:', url);
        return;
    }

    const id = match[1];
    const candidates = [
        ['maxres (1280x720)', `https://img.youtube.com/vi/${id}/maxresdefault.jpg`],
        ['sddefault (640x480)', `https://img.youtube.com/vi/${id}/sddefault.jpg`],
        ['hqdefault (480x360)', `https://img.youtube.com/vi/${id}/hqdefault.jpg`],
        ['mqdefault (320x180)', `https://img.youtube.com/vi/${id}/mqdefault.jpg`]
    ];

    const valid = [];
    for (const [label, src] of candidates) {
        const res = await fetch(src);
        if (!res.ok) continue;

        const buffer = await res.arrayBuffer();
        // YouTube's missing-thumbnail placeholder is ~1.1 KB; real thumbnails are much larger
        if (buffer.byteLength > 2000) {
            valid.push({
                label,
                sizeKB: (buffer.byteLength / 1024).toFixed(1) + ' KB',
                url: src
            });
        }
    }

    console.log('Video ID:', id);
    console.table(valid);
    if (valid[0]) {
        console.log('Best thumbnail URL:', valid[0].url);
    }
    return valid;
}

// Pass a URL via CLI (`node get.js "https://..."`) or fall back to the default below
const inputUrl = process.argv[2] || 'https://youtu.be/43E_scOwCxA?si=GeH7Uu0FkmQoTukl';
getYtThumbnails(inputUrl);