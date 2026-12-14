// Serverless function Vercel: /api/tts
// Meneruskan teks ke layanan TTS Google dan mengembalikan audio MP3.
module.exports = async (req, res) => {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Gunakan metode POST.' });
    }

    let body = req.body;
    if (typeof body === 'string') {
        try { body = JSON.parse(body); } catch { body = {}; }
    }
    const text = String((body && body.text) || '').trim();

    if (!text) {
        return res.status(400).json({ error: 'Silakan masukkan teks terlebih dahulu.' });
    }
    if (text.length > 200) {
        return res.status(400).json({ error: 'Teks terlalu panjang. Maksimal 200 karakter.' });
    }

    const ttsUrl = 'https://translate.google.com/translate_tts'
        + `?ie=UTF-8&q=${encodeURIComponent(text)}&tl=id&client=tw-ob`;

    try {
        const upstream = await fetch(ttsUrl, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0 Safari/537.36'
            },
            signal: AbortSignal.timeout(15000)
        });

        if (!upstream.ok) {
            return res.status(502).json({ error: 'Gagal mengambil suara dari server TTS. Silakan coba kembali.' });
        }

        const audio = Buffer.from(await upstream.arrayBuffer());
        if (audio.length === 0) {
            return res.status(502).json({ error: 'Server TTS mengembalikan audio kosong.' });
        }

        res.setHeader('Content-Type', 'audio/mpeg');
        res.setHeader('Cache-Control', 'no-store');
        return res.status(200).send(audio);
    } catch (err) {
        return res.status(502).json({ error: 'Tidak dapat terhubung ke server TTS.' });
    }
};
