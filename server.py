import os, sys, threading, webbrowser, time, math, glob
try:
    import msvcrt
except ImportError:
    msvcrt = None
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

if getattr(sys, 'frozen', False):
    ROOT = getattr(sys, '_MEIPASS', os.path.dirname(sys.executable))
else:
    ROOT = os.path.dirname(os.path.abspath(__file__))
os.chdir(ROOT)
T0 = time.time()
stats = {'req': 0, 'err': 0, 'bytes': 0}

GOLD=(201,165,107); CREAM=(243,236,221); SAND=(227,196,142); TEAL=(47,168,154)
CORAL=(239,111,90); MUTED=(147,167,182)
FANCY = sys.stdout.isatty() and not os.environ.get('NO_COLOR')

def paint(t,rgb): return ('\x1b[38;2;%d;%d;%dm%s\x1b[0m'%(rgb[0],rgb[1],rgb[2],t)) if FANCY else t
def bold(t): return ('\x1b[1m%s\x1b[22m'%t) if FANCY else t
def dim(t): return ('\x1b[2m%s\x1b[22m'%t) if FANCY else t
def mix(a,b,t): return tuple(round(a[i]+(b[i]-a[i])*t) for i in range(3))
def w(t): sys.stdout.write(t); sys.stdout.flush()
def sleep(ms): time.sleep(ms/1000)

GLYPHS={
'F':['███████╗','██╔════╝','█████╗  ','██╔══╝  ','██║     ','╚═╝     '],
'A':[' █████╗ ','██╔══██╗','███████║','██╔══██║','██║  ██║','╚═╝  ╚═╝'],
'R':['██████╗ ','██╔══██╗','██████╔╝','██╔══██╗','██║  ██║','╚═╝  ╚═╝'],
'E':['███████╗','██╔════╝','█████╗  ','██╔══╝  ','███████╗','╚══════╝'],
'S':['███████╗','██╔════╝','███████╗','╚════██║','███████║','╚══════╝'],
'D':['██████╗ ','██╔══██╗','██║  ██║','██║  ██║','██████╔╝','╚═════╝ '],
'V':['██╗   ██╗','██║   ██║','██║   ██║','╚██╗ ██╔╝',' ╚████╔╝ ','  ╚═══╝  ']}
BANNER=[''.join((GLYPHS.get(c,'   ')[r] if c!=' ' else '   ') for c in 'FARES DEV') for r in range(6)]

def grad(row,shift):
    out=''
    for i,ch in enumerate(row):
        wv=(math.sin((i+shift)/5)+1)/2
        if ch==' ': out+=' '
        else: out+=paint(ch,mix(GOLD,CREAM,wv*0.9))
    return out

def show_banner():
    if not FANCY:
        w('\n  FARES DEV  |  BLS Pharos local server\n\n'); return
    w('\x1b[?25l\n')
    for r in range(6): w('  '+grad(BANNER[r],0)+'\n'); sleep(70)
    for f in range(1,23):
        w('\x1b[6A')
        for r in range(6): w('  '+grad(BANNER[r],f*2+r)+'\n')
        sleep(45)
    tag='Brilliance Academy  x  Pharos University'; typed=''
    w('\n')
    for ch in tag:
        typed+=ch; w('\r  '+paint('▍ ',GOLD)+paint(typed,SAND)); sleep(22)
    w('\n  '+dim(paint('Dev by Fares',MUTED))+'\n\n\x1b[?25h')

def step(name,fn):
    w('  '+dim('• ')+name+' ... ')
    t=time.time(); res=fn(); dt=time.time()-t
    w(paint('ok',TEAL)+' '+dim('%.2fs'%dt)+'\n'); return res

def human(n):
    for u in ['B','KB','MB','GB']:
        if n<1024 or u=='GB': return ('%.1f%s'%(n,u) if u!='B' else '%dB'%n)
        n/=1024

class H(SimpleHTTPRequestHandler):
    def log_message(self,fmt,*a):
        stats['req']+=1
        w('\r\x1b[K  '+paint('»',GOLD)+' '+dim(self.path)+' '+paint(fmt%a,MUTED)+'\n')
    def end_headers(self):
        self.send_header('Cache-Control','no-store'); super().end_headers()
    def send_head(self):
        r=super().send_head()
        if r:
            try: stats['bytes']+=int(self.headers.get('Content-Length') or 0)
            except: pass
        return r

def print_stats():
    up=int(time.time()-T0)
    w('\n  '+paint('uptime',GOLD)+' %ds   '%up+paint('requests',GOLD)+' %d   '%stats['req']+paint('sent',GOLD)+' %s\n\n'%(stats['bytes'] and human(stats['bytes']) or '0B'))

def shutdown(srv):
    if FANCY:
        frames=['⠋','⠙','⠹','⠸','⠼','⠴','⠦','⠧','⠇','⠏']
        for i in range(8): w('\r  '+paint(frames[i%10],GOLD)+' '+dim('Shutting down...')+'  '); sleep(55)
        w('\r\x1b[2K')
    print_stats(); w('  '+paint('Thanks for using Fares Dev',SAND)+'\n\n'); srv.shutdown()

def main():
    if FANCY: w('\x1b]0;Fares Dev - BLS Pharos\x07')
    show_banner()
    def count_files():
        files=0;size=0
        for dp,_,fns in os.walk(ROOT):
            for f in fns:
                if f in ('BrillianceAcademy.exe','server.py'): continue
                try: files+=1; size+=os.path.getsize(os.path.join(dp,f))
                except: pass
        return '%d files, %s'%(files,human(size))
    step('Checking project files',lambda:'index.html found' if os.path.exists('index.html') else (_ for _ in ()).throw(Exception('index.html missing')))
    nfiles=step('Scanning files',count_files)
    pages=[f for f in os.listdir(ROOT) if f.endswith('.html')]
    step('Reading pages',lambda:'%d pages: %s'%(len(pages),', '.join(pages[:6])))
    env_port = os.environ.get('PORT')
    if env_port:
        port = int(env_port); host = '0.0.0.0'
    else:
        port = 8642; host = '127.0.0.1'
        for _ in range(20):
            try:
                srv = ThreadingHTTPServer((host, port), H); break
            except OSError: port += 1
        else:
            w('  ' + paint('x', CORAL) + ' no free port\n'); return
    local = 'http://localhost:%d' % port if host == '127.0.0.1' else 'http://0.0.0.0:%d' % port
    w('\n  ' + bold(paint('Server is running', TEAL)) + '\n\n')
    w('  ' + paint('Local   ', GOLD) + paint(local, CREAM) + '\n')
    if host == '127.0.0.1':
        w('\n  ' + dim('keys:  o open browser   s stats   c clear   q quit') + '\n\n')
        webbrowser.open(local)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    try:
        while True:
            if msvcrt and msvcrt.kbhit():
                k=msvcrt.getwch()
                if k in ('q','\x03'): shutdown(srv); return
                if k=='o': webbrowser.open(local)
                if k=='s': print_stats()
                if k=='c': w('\x1bc'+paint('  Fares Dev  ',GOLD)+dim(local)+'\n\n')
            time.sleep(0.1)
    except KeyboardInterrupt:
        shutdown(srv)

if __name__=='__main__': main()
