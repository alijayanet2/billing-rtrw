const { Client } = require('ssh2');

const conn = new Client();
conn.on('ready', () => {
  const nodeCmd = `export PATH=$PATH:/usr/local/bin:/home/alijaya/.nvm/versions/node/$(ls /home/alijaya/.nvm/versions/node 2>/dev/null | tail -1)/bin; node -e "
    const db = require('/home/alijaya/billing-rtrw/config/database');
    const pvo = db.prepare('SELECT * FROM public_voucher_orders WHERE voucher_code LIKE ? OR id = ?').all('%9871%', 9871);
    console.log('pvo:', JSON.stringify(pvo, null, 2));
    try {
      const v = db.prepare('SELECT * FROM vouchers WHERE code LIKE ?').all('%9871%');
      console.log('vouchers:', JSON.stringify(v, null, 2));
    } catch(e) { console.log('vouchers err:', e.message); }
    try {
      const at = db.prepare('SELECT * FROM agent_transactions WHERE voucher_code LIKE ?').all('%9871%');
      console.log('agent_transactions:', JSON.stringify(at, null, 2));
    } catch(e) { console.log('agent_transactions err:', e.message); }
    process.exit(0);
  "`;
  conn.exec(nodeCmd, (err, stream) => {
    if (err) throw err;
    stream.on('close', (code) => {
      conn.end();
      process.exit(code || 0);
    }).on('data', (d) => process.stdout.write(d)).stderr.on('data', (d) => process.stderr.write(d));
  });
}).connect({ host: '192.168.8.8', port: 22, username: 'alijaya', password: '060111' });
