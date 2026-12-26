const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, 'dist');
const mediaTypes = { '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp4': 'video/mp4' };
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };
http.createServer((req, res) => {
    let pathname;
    try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
    catch { res.writeHead(400).end(); return; }
    const file = path.resolve(root, '.' + (pathname.endsWith('/') ? pathname + 'index.html' : pathname));
    if (!file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
    fs.readFile(file, (error, content) => {
        if (error) { res.writeHead(404).end('Not found'); return; }
        const ext = path.extname(file);
        const headers = { 'Content-Type': types[ext] || mediaTypes[ext] || 'application/octet-stream', 'Cache-Control': 'no-store' };
        if (ext === '.mp4')
        {
            headers['Accept-Ranges'] = 'bytes';
            const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range);
            if (range)
            {
                const start = Number(range[1]);
                const end = Math.min(Number(range[2] || content.length - 1), content.length - 1);
                if (start > end) return res.writeHead(416, { 'Content-Range': 'bytes */' + content.length }).end();
                headers['Content-Range'] = `bytes ${start}-${end}/${content.length}`;
                headers['Content-Length'] = end - start + 1;
                return res.writeHead(206, headers).end(content.subarray(start, end + 1));
            }
        }
        headers['Content-Length'] = content.length;
        res.writeHead(200, headers);
        res.end(content);
    });
}).listen(6007, '127.0.0.1', () => console.log('Visual studies: http://localhost:6007'));
