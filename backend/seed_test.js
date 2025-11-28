const http = require('http');
const data = JSON.stringify({ deviceName: 'DVB-Modulator', temperature: 23, date: '2025-11-10' });
const opts = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/chatbot/seed-log',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(data)
  }
};

const req = http.request(opts, res => {
  let s = '';
  res.on('data', c => s += c);
  res.on('end', () => {
    console.log('STATUS', res.statusCode);
    console.log('BODY', s);
  });
});

req.on('error', e => console.error('ERR', e));
req.write(data);
req.end();
