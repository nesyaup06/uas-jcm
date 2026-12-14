// Serverless function Vercel: /api/scan
// Mengukur latensi, IP, dan header server dari sebuah domain (rule-based "AI").
const dns = require('dns').promises;
const net = require('net');

function isPrivateIp(ip) {
    if (!net.isIP(ip)) return true;
    return (
        ip.startsWith('10.') ||
        ip.startsWith('127.') ||
        ip.startsWith('192.168.') ||
        ip.startsWith('169.254.') ||
        /^172\.(1[6-9]|2\d|3[01])\./.test(ip) ||
        ip === '0.0.0.0' ||
        ip === '::1' ||
        ip.startsWith('fc') || ip.startsWith('fd')
    );
}

module.exports = async (req, res) => {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Gunakan metode POST.' });
    }

    let body = req.body;
    if (typeof body === 'string') {
        try { body = JSON.parse(body); } catch { body = {}; }
    }

    let input = String((body && body.url) || '').trim();
    if (!input) {
        return res.status(400).json({ error: 'Domain tidak valid. Silakan masukkan URL yang benar.' });
    }
    if (!/^(f|ht)tps?:\/\//i.test(input)) {
        input = 'https://' + input;
    }

    let parsed;
    try {
        parsed = new URL(input);
    } catch {
        return res.status(400).json({ error: 'Domain tidak valid. Silakan masukkan URL yang benar.' });
    }
    const domain = parsed.hostname;
    if (!domain) {
        return res.status(400).json({ error: 'Domain tidak valid. Silakan masukkan URL yang benar.' });
    }

    // 1. Resolve IP
    let ip = '-';
    try {
        const looked = await dns.lookup(domain);
        ip = looked.address;
    } catch {
        return res.status(400).json({ error: 'Domain tidak dapat di-resolve (DNS gagal).' });
    }
    if (isPrivateIp(ip)) {
        return res.status(400).json({ error: 'Target berada di jaringan privat dan tidak dapat dipindai.' });
    }

    // 2. Latensi + header (HEAD agar cepat, seperti versi PHP)
    let latency = -1;
    let httpCode = 0;
    let serverSoftware = 'Unknown / Hidden';
    const start = Date.now();
    try {
        const r = await fetch(parsed.toString(), {
            method: 'HEAD',
            redirect: 'follow',
            signal: AbortSignal.timeout(5000)
        });
        latency = Math.round((Date.now() - start) * 100) / 100;
        httpCode = r.status;
        serverSoftware = r.headers.get('server') || 'Unknown / Hidden';
    } catch {
        latency = -1;
    }

    // 3. Logika "AI" rule-based (sama dengan versi PHP)
    let aiScore = 100;
    let predictedHardware = 'Standard Cloud Instance (2 vCPU, 4GB RAM)';
    let networkQuality = 'Excellent';

    if (latency > 300 || latency === -1) {
        aiScore -= 40;
        networkQuality = 'Poor / High Congestion';
    } else if (latency > 150) {
        aiScore -= 20;
        networkQuality = 'Moderate / Average';
    }

    const sw = serverSoftware.toLowerCase();
    if (sw.includes('cloudflare')) {
        predictedHardware = 'Edge CDN Network (Distributed Proxy)';
    } else if (sw.includes('nginx') && latency >= 0 && latency < 50) {
        predictedHardware = 'High-Performance Dedicated Server (SSD, Optimized RAM)';
    } else if (httpCode >= 400) {
        aiScore = 30;
        predictedHardware = 'Server Down / Restricted Access';
    }

    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({
        domain,
        ip,
        latency,
        http_code: httpCode,
        server_software: serverSoftware,
        ai_score: aiScore,
        network_quality: networkQuality,
        predicted_hardware: predictedHardware
    });
};
