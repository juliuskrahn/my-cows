'use strict';
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const types = {'.html':'text/html', '.css':'text/css', '.js':'text/javascript', '.png':'image/png'};

// Serve only the assets used by the game. A new port keeps test saves isolated.
module.exports = async function serve() {
  const root = path.resolve(__dirname, '..');
  const files = new Set(['/index.html', '/style.css']);
  for (const dir of ['src','assets']) {
    for (const name of fs.readdirSync(path.join(root,dir))) files.add('/'+dir+'/'+name);
  }
  const server = http.createServer((req,res)=>{
    const file = req.url === '/' ? '/index.html' : req.url;
    if (file === '/favicon.ico') return res.writeHead(204).end();
    if (!files.has(file)) return res.writeHead(404).end();
    res.writeHead(200, {'Content-Type':types[path.extname(file)]});
    fs.createReadStream(path.join(root,file)).pipe(res);
  });
  await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve));
  return {url:'http://127.0.0.1:'+server.address().port+'/', close:()=>server.close()};
};
