const { Client } = require('ssh2');

const conn = new Client();
conn.on('ready', () => {
  console.log('[SSH] Connected to 192.168.8.8');
  const cmd = `export PATH="/home/alijaya/.nvm/versions/node/v20.20.2/bin:$PATH"
cd /home/alijaya/billing-rtrw
echo "=== PULLING LATEST CODE ==="
git pull origin main
echo "=== RELOADING PM2 BILLING ==="
pm2 reload billing
echo "=== STATUS AFTER RELOAD ==="
pm2 status
`;
  conn.exec(cmd, (err, stream) => {
    if (err) throw err;
    stream.on('data', (d) => process.stdout.write(d));
    stream.stderr.on('data', (d) => process.stderr.write(d));
    stream.on('close', (code) => {
      console.log(`[SSH] Closed with code ${code}`);
      conn.end();
    });
  });
}).connect({
  host: '192.168.8.8',
  port: 22,
  username: 'alijaya',
  password: '060111',
  readyTimeout: 10000
});
