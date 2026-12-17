const sendHtml = (res, status, body) => { res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(body); };
const sendJson = (res, status, body) => { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(body)); };
const parseQuery = url => Object.fromEntries(url.searchParams);
function readBody(req) {
  return new Promise((resolve, reject) => {
    let bytes = 0, chunks = [], tooLarge = false;
    req.on('data', chunk => {
      bytes += chunk.length;
      if (bytes > 10240) {
        if (!tooLarge) { tooLarge = true; chunks = []; const error = new Error('Body too large'); error.status = 413; reject(error); }
        return;
      }
      if (!tooLarge) chunks.push(chunk);
    });
    req.on('end', () => { if (!tooLarge) resolve(Object.fromEntries(new URLSearchParams(Buffer.concat(chunks).toString('utf8')))); });
    req.on('error', reject);
  });
}
module.exports = { sendHtml, sendJson, parseQuery, readBody };
