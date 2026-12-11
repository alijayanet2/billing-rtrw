const { Client } = require('ssh2');
const conn = new Client();

const script = `
const db = require('./config/database');
const { getSetting } = require('./config/settingsManager');
console.log('=== OLT SETTINGS ON SERVER ===');
console.log('olt_vendor:', getSetting('olt_vendor', ''));
console.log('olt_host:', getSetting('olt_host', ''));
console.log('olt_port:', getSetting('olt_port', 22));
console.log('olt_username:', getSetting('olt_username', ''));

try {
  const olts = db.prepare('SELECT id, name, vendor, host, port, username, is_active FROM olts').all();
  console.log('OLTs in database:', olts);
} catch (e) {
  console.log('olts table error:', e.message);
}
`;

conn.on('ready', () => {
  const cmd = 'export PATH=/home/alijaya/.nvm/versions/node/v20.20.2/bin:$PATH; cd /home/alijaya/billing-rtrw && node';
  conn.exec(cmd, (err, stream) => {
    if (err) throw err;
    stream.on('close', () => conn.end())
      .on('data', d => process.stdout.write(d))
      .stderr.on('data', d => process.stderr.write(d));
    stream.write(script);
    stream.end();
  });
}).connect({ host: '192.168.8.8', port: 22, username: 'alijaya', password: '060111' });
