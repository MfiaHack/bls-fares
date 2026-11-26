'use strict';
const FaresDev_http =require("http");
const FaresDev_fs= require('fs');
const FaresDev_path= require('path');
const FaresDev_os = require('os');
const FaresDev_child = require('child_process');

const  FaresDev_ROOT =__dirname;
const FaresDev_args= process.argv.slice(2);
const FaresDev_hasFlag =FaresDev_name => FaresDev_args.indexOf('--' + FaresDev_name) !== -1;
const FaresDev_getOpt = (FaresDev_name,FaresDev_fallback) => {
    const FaresDev_hit = FaresDev_args.find(FaresDev_a => FaresDev_a.indexOf('--' + FaresDev_name + '=') === 0);
    return FaresDev_hit ? FaresDev_hit.split('=')[1] : FaresDev_fallback;
};
const FaresDev_START_PORT= parseInt(FaresDev_getOpt('port', process.env.PORT|| '8642'), 10) || 8642;
const FaresDev_HOST= FaresDev_getOpt('host', '0.0.0.0');
const FaresDev_NO_OPEN= FaresDev_hasFlag('no-open');
const FaresDev_FANCY = Boolean(process.stdout.isTTY) && !process.env.NO_COLOR&& !FaresDev_hasFlag('plain');
const FaresDev_HIDDEN=  ['server.js', 'server.py', 'package.json', 'railway.json', 'requirements.txt', 'start.bat', 'package-lock.json', 'make-gallery.js', 'README.txt', 'BrillianceAcademy.exe', 'BrillianceAcademy.spec', '.gitignore'];

const  FaresDev_GOLD =[201, 165, 107];
const FaresDev_CREAM=[243, 236,  221];
const FaresDev_SAND= [227,196,  142];
const FaresDev_TEAL = [47, 168, 154];
const FaresDev_CORAL =[239, 111, 90];
const FaresDev_AMBER =[224, 169, 59];
const FaresDev_SKY =[58, 110,  165];
const FaresDev_MUTED=[147, 167, 182];

const FaresDev_paint=(FaresDev_text, FaresDev_rgb) => (FaresDev_FANCY ?  '\x1b[38;2;' + FaresDev_rgb[0] + ';'+FaresDev_rgb[1] + ';' + FaresDev_rgb[2]+ 'm' +FaresDev_text +  '\x1b[0m' :FaresDev_text);
const FaresDev_bold =FaresDev_text => (FaresDev_FANCY ? '\x1b[1m' +FaresDev_text +  '\x1b[22m' : FaresDev_text);
const FaresDev_dim=FaresDev_text => (FaresDev_FANCY? '\x1b[2m'+FaresDev_text + '\x1b[22m' : FaresDev_text);
const FaresDev_write =FaresDev_text  => process.stdout.write(FaresDev_text);
const FaresDev_sleep =FaresDev_ms => new Promise(FaresDev_done => setTimeout(FaresDev_done, FaresDev_ms));
const FaresDev_mix =(FaresDev_a, FaresDev_b, FaresDev_t) => [0, 1, 2].map(FaresDev_i => Math.round(FaresDev_a[FaresDev_i]+ (FaresDev_b[FaresDev_i] - FaresDev_a[FaresDev_i])* FaresDev_t));

const FaresDev_GLYPHS= {
  F:['███████╗','██╔════╝', '█████╗  ', '██╔══╝  ', '██║     ','╚═╝     '],
  A: [' █████╗ ', '██╔══██╗', '███████║', '██╔══██║', '██║  ██║', '╚═╝  ╚═╝'],
  R: ['██████╗ ', '██╔══██╗', '██████╔╝', '██╔══██╗', '██║  ██║',"╚═╝  ╚═╝"],
  E: ['███████╗', '██╔════╝', '█████╗  ', '██╔══╝  ',  '███████╗', '╚══════╝'],
  S: ['███████╗', '██╔════╝', '███████╗', '╚════██║', '███████║', '╚══════╝'],
  D:['██████╗ ', '██╔══██╗', '██║  ██║', '██║  ██║', '██████╔╝', '╚═════╝ '],
  V: ['██╗   ██╗', '██║   ██║', '██║   ██║', '╚██╗ ██╔╝', ' ╚████╔╝ ', '  ╚═══╝  ']
};
const FaresDev_wordRows= FaresDev_word => {
   const FaresDev_rows = [];
   for(let FaresDev_r = 0; FaresDev_r< 6; FaresDev_r++) FaresDev_rows.push(FaresDev_word.split('').map(FaresDev_ch => (FaresDev_ch === ' ' ? '   ' : FaresDev_GLYPHS[FaresDev_ch][FaresDev_r])).join(""));
   return FaresDev_rows;

};
const FaresDev_BANNER= FaresDev_wordRows("FARES DEV");


const FaresDev_gradientRow = (FaresDev_row, FaresDev_shift) => {
  let FaresDev_out ="";
  for(let FaresDev_i= 0; FaresDev_i < FaresDev_row.length; FaresDev_i++) {
    const FaresDev_wave = (Math.sin((FaresDev_i + FaresDev_shift) / 5)+ 1) / 2;
    FaresDev_out += FaresDev_paint(FaresDev_row[FaresDev_i], FaresDev_mix(FaresDev_GOLD,FaresDev_CREAM,FaresDev_wave *0.9));
  }
  return FaresDev_out;

};

async function  FaresDev_showBanner() {
  if (!FaresDev_FANCY) {FaresDev_write('\n  FARES DEV  |  BLS Pharos local server\n\n'); return; }
  FaresDev_write('\x1b[?25l\n');
  for(let FaresDev_r = 0; FaresDev_r < FaresDev_BANNER.length; FaresDev_r++) { FaresDev_write('  ' +FaresDev_gradientRow(FaresDev_BANNER[FaresDev_r],0) + '\n'); await FaresDev_sleep(70); }
  for (let FaresDev_f =1; FaresDev_f <= 22; FaresDev_f++) {
    FaresDev_write('\x1b[' +FaresDev_BANNER.length +'A');
    for (let FaresDev_r=  0; FaresDev_r<FaresDev_BANNER.length; FaresDev_r++) FaresDev_write('  '+ FaresDev_gradientRow(FaresDev_BANNER[FaresDev_r], FaresDev_f * 2 +FaresDev_r)+ '\n');
    await FaresDev_sleep(45);
  }
  const FaresDev_tag = 'Brilliance Academy  x  Pharos University';
  let FaresDev_typed="";
  FaresDev_write('\n');
  for(const FaresDev_ch of FaresDev_tag) { FaresDev_typed += FaresDev_ch; FaresDev_write('\r  '+ FaresDev_paint("▍ ",FaresDev_GOLD)+ FaresDev_paint(FaresDev_typed, FaresDev_SAND)); await FaresDev_sleep(22); }
  FaresDev_write('\n  '+FaresDev_dim(FaresDev_paint('Dev by Fares', FaresDev_MUTED)) +'\n\n\x1b[?25h');
}

const FaresDev_FRAMES= ["⠋", "⠙", '⠹','⠸', '⠼',  "⠴", '⠦', '⠧','⠇', '⠏'];
async function FaresDev_step(FaresDev_label, FaresDev_work) {
    if(!FaresDev_FANCY) { const FaresDev_plain = await FaresDev_work(); FaresDev_write('  [ok] ' + FaresDev_label +(FaresDev_plain ?"  " + FaresDev_plain :'') + '\n'); return; }
    let FaresDev_i = 0, FaresDev_finished= false, FaresDev_detail='';
    const FaresDev_timer= setInterval(() => {
        if(!FaresDev_finished) FaresDev_write('\r  ' + FaresDev_paint(FaresDev_FRAMES[FaresDev_i++ %  FaresDev_FRAMES.length], FaresDev_GOLD) + ' ' +FaresDev_label + '   ');
    }, 70);
    const FaresDev_started= Date.now();
    FaresDev_detail =await FaresDev_work();
    const FaresDev_left =420  - (Date.now() - FaresDev_started);
    if (FaresDev_left>0) await FaresDev_sleep(FaresDev_left);
    FaresDev_finished = true; clearInterval(FaresDev_timer);
    FaresDev_write('\r\x1b[2K  '+FaresDev_paint('✔', FaresDev_TEAL)+ ' ' +FaresDev_label+(FaresDev_detail ? '  '+FaresDev_dim(FaresDev_paint(FaresDev_detail,FaresDev_MUTED)) :'') + '\n');
}

async function FaresDev_progress(FaresDev_label) {
  if (!FaresDev_FANCY) return;
  const FaresDev_width =30;
  for (let FaresDev_p= 0; FaresDev_p <= 100; FaresDev_p += 4) {
    const FaresDev_filled=Math.round(FaresDev_width *FaresDev_p / 100);
    const FaresDev_bar =FaresDev_paint('█'.repeat(FaresDev_filled), FaresDev_mix(FaresDev_GOLD, FaresDev_TEAL, FaresDev_p / 100))+ FaresDev_dim('░'.repeat(FaresDev_width - FaresDev_filled));
    FaresDev_write('\r  '+FaresDev_bar +' ' + FaresDev_paint(String(FaresDev_p).padStart(3) +  '%',FaresDev_SAND) +'  ' + FaresDev_dim(FaresDev_label));
    await FaresDev_sleep(14);
  }
  FaresDev_write('\n');

}

const FaresDev_MIME={
   '.html': 'text/html; charset=utf-8','.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
   '.mjs': 'text/javascript; charset=utf-8','.json': 'application/json; charset=utf-8', '.svg': "image/svg+xml",
   '.png': 'image/png', ".jpg": 'image/jpeg', '.jpeg':'image/jpeg', '.gif':  'image/gif', '.webp': 'image/webp',
   '.ico':"image/x-icon",'.woff': 'font/woff', '.woff2':'font/woff2','.ttf':'font/ttf','.otf':'font/otf',
   '.txt':  'text/plain; charset=utf-8', '.map': 'application/json', '.mp4': 'video/mp4', '.webm':'video/webm',
   '.pdf': 'application/pdf'
};

function FaresDev_countFiles(FaresDev_dir) {
  let FaresDev_files = 0,FaresDev_bytes= 0;
  for (const FaresDev_entry of FaresDev_fs.readdirSync(FaresDev_dir, { withFileTypes: true })) {
    if(FaresDev_entry.name === 'node_modules' || FaresDev_entry.name[0] === '.') continue;
    const FaresDev_full =FaresDev_path.join(FaresDev_dir, FaresDev_entry.name);
    if(FaresDev_entry.isDirectory()) { const FaresDev_sub=FaresDev_countFiles(FaresDev_full); FaresDev_files += FaresDev_sub.files; FaresDev_bytes  += FaresDev_sub.bytes; }
    else { FaresDev_files++; FaresDev_bytes  += FaresDev_fs.statSync(FaresDev_full).size; }
  }
  return {files:FaresDev_files, bytes: FaresDev_bytes};
}
const FaresDev_humanSize = FaresDev_n => (FaresDev_n < 1024? FaresDev_n +' B' : FaresDev_n<1048576 ? (FaresDev_n / 1024).toFixed(1) + ' KB' : (FaresDev_n / 1048576).toFixed(2)+ ' MB');
const FaresDev_clock=() => new Date().toTimeString().slice(0,8);

const  FaresDev_stats ={ requests: 0,  errors:0, bytes: 0,started: Date.now() };
const FaresDev_methodColor =FaresDev_m => (FaresDev_m === 'GET'? FaresDev_TEAL : FaresDev_m === 'HEAD' ?FaresDev_SKY :FaresDev_AMBER);
const FaresDev_statusColor = FaresDev_s => (FaresDev_s >= 500 ?FaresDev_CORAL : FaresDev_s >= 400? FaresDev_AMBER : FaresDev_s>= 300 ? FaresDev_SKY :FaresDev_TEAL);

function  FaresDev_notFoundPage(FaresDev_urlPath) {
    return '<!doctype html><meta charset="utf-8"><title>404</title><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#05131f;color:#e3c48e;font:18px/1.8 system-ui,sans-serif;text-align:center">'
        +'<div><div style="font-size:92px;letter-spacing:.1em;color:#c9a56b">404</div><p>Not found: '+ FaresDev_urlPath.replace(/[<>&]/g, '') + '</p><p style="opacity:.6">Dev by Fares</p></div>';
}


function FaresDev_logRequest(FaresDev_req, FaresDev_res, FaresDev_started, FaresDev_urlPath) {
    const FaresDev_ms=Date.now() - FaresDev_started;
    const FaresDev_size =FaresDev_req.sentSize|| 0;
    FaresDev_stats.requests++; FaresDev_stats.bytes += FaresDev_size;
    if(FaresDev_res.statusCode >=400) FaresDev_stats.errors++;
    const FaresDev_method = FaresDev_req.method.padEnd(4);
    const FaresDev_line = '  '+ FaresDev_dim(FaresDev_clock()) +'  ' +FaresDev_paint(FaresDev_method, FaresDev_methodColor(FaresDev_req.method)) + "  "
        + FaresDev_paint(String(FaresDev_res.statusCode), FaresDev_statusColor(FaresDev_res.statusCode))+ '  ' +  FaresDev_dim(String(FaresDev_ms +'ms').padStart(6)) + '  '
        + FaresDev_dim(FaresDev_humanSize(FaresDev_size).padStart(9)) + "  "+ FaresDev_paint(FaresDev_urlPath, FaresDev_CREAM);
    FaresDev_write(FaresDev_line + '\n');
}

function FaresDev_handler(FaresDev_req, FaresDev_res) {
  const FaresDev_started=Date.now();
  let FaresDev_urlPath= '/';
  try { FaresDev_urlPath= decodeURIComponent((FaresDev_req.url || "/").split('?')[0].split('#')[0]); } catch (FaresDev_err) { FaresDev_urlPath = '/'; }
  FaresDev_res.once('close', ()  => FaresDev_logRequest(FaresDev_req,FaresDev_res, FaresDev_started, FaresDev_urlPath));
  if (FaresDev_req.method !== 'GET' && FaresDev_req.method !== 'HEAD') { FaresDev_res.writeHead(405, {Allow:'GET, HEAD'  }); FaresDev_res.end(); return;}
  let FaresDev_target=FaresDev_path.join(FaresDev_ROOT,FaresDev_path.normalize(FaresDev_urlPath));
  const FaresDev_base= FaresDev_path.basename(FaresDev_target);
  const FaresDev_blocked= FaresDev_target.indexOf(FaresDev_ROOT) !== 0 ||FaresDev_HIDDEN.indexOf(FaresDev_base) !== -1 ||FaresDev_base[0] === '.'||FaresDev_target.indexOf('node_modules') !== -1;
  const FaresDev_serve =FaresDev_file =>  {
    const FaresDev_type = FaresDev_MIME[FaresDev_path.extname(FaresDev_file).toLowerCase()]||  'application/octet-stream';
    FaresDev_fs.stat(FaresDev_file, (FaresDev_err, FaresDev_info) => {
      if (FaresDev_err || !FaresDev_info.isFile()) return FaresDev_missing();
      FaresDev_req.sentSize = FaresDev_info.size;
      FaresDev_res.writeHead(200, {'Content-Type': FaresDev_type, 'Content-Length': FaresDev_info.size, 'Cache-Control':'no-cache'});
      if (FaresDev_req.method  === 'HEAD') return FaresDev_res.end();
      FaresDev_fs.createReadStream(FaresDev_file).pipe(FaresDev_res);
    });
  };
  const FaresDev_missing = () => {
    const FaresDev_body = FaresDev_notFoundPage(FaresDev_urlPath);
    FaresDev_req.sentSize=Buffer.byteLength(FaresDev_body);
    FaresDev_res.writeHead(404, {'Content-Type': 'text/html; charset=utf-8', "Content-Length": Buffer.byteLength(FaresDev_body) });
    FaresDev_res.end(FaresDev_req.method === 'HEAD'? undefined :FaresDev_body);
  };
  if (FaresDev_blocked) return FaresDev_missing();

  FaresDev_fs.stat(FaresDev_target, (FaresDev_err, FaresDev_info) => {
    if(!FaresDev_err && FaresDev_info.isDirectory()) FaresDev_target = FaresDev_path.join(FaresDev_target, 'index.html');
    FaresDev_serve(FaresDev_target);
  });
}

function FaresDev_listen(FaresDev_port,FaresDev_tries) {
  return new Promise((FaresDev_done, FaresDev_fail) => {
    const FaresDev_server= FaresDev_http.createServer(FaresDev_handler);
    FaresDev_server.once('error', FaresDev_err => {
      if (FaresDev_err.code === 'EADDRINUSE'&& FaresDev_tries <20) FaresDev_listen(FaresDev_port + 1,FaresDev_tries + 1).then(FaresDev_done, FaresDev_fail);
      else FaresDev_fail(FaresDev_err);
    });
    FaresDev_server.listen(FaresDev_port, FaresDev_HOST, () => FaresDev_done({ server: FaresDev_server, port:FaresDev_port }));
  });
}


function FaresDev_lanAddress() {
    const FaresDev_nets = FaresDev_os.networkInterfaces();
    for(const FaresDev_name of Object.keys(FaresDev_nets)) for (const FaresDev_net of FaresDev_nets[FaresDev_name]) if (FaresDev_net.family === 'IPv4'&&!FaresDev_net.internal) return FaresDev_net.address;
    return null;
}

function FaresDev_openBrowser(FaresDev_url) {
    const FaresDev_cmd = process.platform  === 'win32' ?'cmd' :process.platform === 'darwin' ? 'open' : 'xdg-open';
    const FaresDev_argv=process.platform === 'win32' ? ['/c','start', '""', FaresDev_url] :[FaresDev_url];
    try { FaresDev_child.spawn(FaresDev_cmd, FaresDev_argv, { detached: true, stdio: 'ignore' }).on('error', () => {}).unref(); } catch (FaresDev_err) {}
}

function FaresDev_printStats() {
  const FaresDev_up =Math.round((Date.now() - FaresDev_stats.started) / 1000);
  FaresDev_write('\n  ' +FaresDev_paint('uptime',FaresDev_GOLD)+' '+FaresDev_up+ 's   ' + FaresDev_paint('requests', FaresDev_GOLD)+' ' + FaresDev_stats.requests
    + '   ' +FaresDev_paint('errors', FaresDev_stats.errors ? FaresDev_CORAL : FaresDev_TEAL)+" "+ FaresDev_stats.errors +'   ' +FaresDev_paint('sent', FaresDev_GOLD) + ' ' + FaresDev_humanSize(FaresDev_stats.bytes) +'\n\n');
}

async function FaresDev_shutdown(FaresDev_server) {
   if (FaresDev_FANCY) {
      for (let FaresDev_i=0; FaresDev_i < 8; FaresDev_i++) {FaresDev_write('\r  ' +FaresDev_paint(FaresDev_FRAMES[FaresDev_i % FaresDev_FRAMES.length], FaresDev_GOLD)+ ' ' +FaresDev_dim('Shutting down...') + "  "); await FaresDev_sleep(55); }
      FaresDev_write('\r\x1b[2K');
   }
   FaresDev_printStats();
   FaresDev_write('  ' + FaresDev_paint('Thanks for using Fares Dev', FaresDev_SAND) + '\n\n');
   FaresDev_server.close(() => process.exit(0));
   setTimeout(() => process.exit(0), 600);

}

async function FaresDev_main() {
    if (FaresDev_FANCY) FaresDev_write('\x1b]0;Fares Dev - BLS Pharos\x07');
    await FaresDev_showBanner();
    let FaresDev_found = null;
    await FaresDev_step('Checking project files', async () => {
        if(!FaresDev_fs.existsSync(FaresDev_path.join(FaresDev_ROOT, 'index.html'))) throw new Error('index.html not found next to server.js');
        FaresDev_found = FaresDev_countFiles(FaresDev_ROOT);
        return FaresDev_found.files + ' files, ' + FaresDev_humanSize(FaresDev_found.bytes);

    });
    await FaresDev_step("Reading pages", async () => {
        const FaresDev_pages = FaresDev_fs.readdirSync(FaresDev_ROOT).filter(FaresDev_f => FaresDev_f.slice(-5) === '.html');
        return FaresDev_pages.length + ' pages: ' + FaresDev_pages.join(", ");
    });
    let FaresDev_live = null;
    await FaresDev_step('Looking for a free port', async () => {
        FaresDev_live = await FaresDev_listen(FaresDev_START_PORT, 0);
        return FaresDev_live.port === FaresDev_START_PORT ?  "port " + FaresDev_live.port : 'port ' + FaresDev_START_PORT + ' busy, using '+ FaresDev_live.port;
    });
    await FaresDev_progress('starting server');
    const FaresDev_local='http://localhost:' + FaresDev_live.port;
    const FaresDev_lan = FaresDev_lanAddress();
    FaresDev_write('\n  ' +FaresDev_bold(FaresDev_paint('Server is running',  FaresDev_TEAL)) + '\n\n');
    FaresDev_write('  '+ FaresDev_paint('Local   ', FaresDev_GOLD) +FaresDev_paint(FaresDev_local, FaresDev_CREAM) + '\n');
    if(FaresDev_lan) FaresDev_write('  ' + FaresDev_paint('Network ', FaresDev_GOLD) + FaresDev_paint('http://' + FaresDev_lan+ ':' +FaresDev_live.port, FaresDev_CREAM) + '\n');
    FaresDev_write('\n  ' +FaresDev_dim("keys:  o open browser   s stats   c clear   q quit") + '\n\n');
    if (!FaresDev_NO_OPEN) FaresDev_openBrowser(FaresDev_local);
    if (process.stdin.isTTY) {
        process.stdin.setRawMode(true); process.stdin.resume(); process.stdin.setEncoding('utf8');
        process.stdin.on("data", FaresDev_key => {
            if (FaresDev_key ===  ''||FaresDev_key === 'q') FaresDev_shutdown(FaresDev_live.server);
            else if (FaresDev_key === 'o') FaresDev_openBrowser(FaresDev_local);
            else if(FaresDev_key === 's') FaresDev_printStats();
            else if (FaresDev_key === 'c') FaresDev_write('\x1bc' +FaresDev_paint('  Fares Dev  ', FaresDev_GOLD) + FaresDev_dim(FaresDev_local)+'\n\n');
        });
    }
    process.on('SIGINT', () => FaresDev_shutdown(FaresDev_live.server));
}
FaresDev_main().catch(FaresDev_err => {
   FaresDev_write('\n  '+ FaresDev_paint('x', FaresDev_CORAL) + ' '  + FaresDev_err.message + '\n\n');
   process.exit(1);

});
