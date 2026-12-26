#!/usr/bin/env python3
"""מרענן את carts.json מעמודי העגלות הציבוריים. ספרייה סטנדרטית בלבד.
שימוש: python3 tools/refresh.py [תיקיית מטמון קיימת]"""
import gzip,json,re,sys,os,html,math,time,glob,hashlib,difflib,urllib.request,datetime
from concurrent.futures import ThreadPoolExecutor
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));HERE=os.path.dirname(os.path.abspath(__file__))
CACHE=sys.argv[1] if len(sys.argv)>1 else None
UA={'User-Agent':'coffee-carts-israel/1.0 (+https://github.com/shush12/coffee-carts-israel)'}
def fetch(u):
    for i in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=40) as r:return r.read().decode('utf8','ignore')
        except Exception:time.sleep(3*(i+1))
    return ''
STORE=f'{ROOT}/data/cache.json.gz'
def pages(kind,sitemap,part,parse):
    """מחזיר רשומות. מוריד רק עמודים שהשתנו או שלא נבדקו שבוע."""
    if CACHE:return [q for q in (parse(open(p,errors='ignore').read()) for p in sorted(glob.glob(f'{CACHE}/{kind}/*'))) if q]
    try:old=json.loads(gzip.open(STORE).read())
    except Exception:old={}
    sm=fetch(sitemap);us={}
    for b in re.findall(r'<url>(.*?)</url>',sm,re.S):
        l=re.search(r'<loc>([^<]*)',b);m=re.search(r'<lastmod>([^<]*)',b)
        if l and part in l[1]:us[html.unescape(l[1]).strip()]=m[1] if m else ''
    if len(us)<200:return []
    today=datetime.date.today();wk=lambda u:(int(hashlib.md5(u.encode()).hexdigest(),16)+today.toordinal())%7==0
    new=old.get(kind,{})
    def g(u):
        c=new.get(u)
        if c and not(wk(u) if kind=='h' else c['m']!=us[u]):return c
        t=fetch(urllib.request.quote(u,safe=":/%?=&"));time.sleep(1)
        return {'m':us[u],'r':parse(t)} if t else c
    with ThreadPoolExecutor(2) as e:res=dict(zip(us,e.map(g,us)))
    old[kind]={u:c for u,c in res.items() if c}
    with gzip.GzipFile(STORE,'wb',mtime=0) as f:f.write(json.dumps(old,ensure_ascii=False,sort_keys=True).encode())
    return [c['r'] for c in old[kind].values() if c['r']]
def ld(h):
    o=[]
    for m in re.findall(r'<script[^>]*application/ld\+json[^>]*>(.*?)</script>',h,re.S):
        try:j=json.loads(m)
        except Exception:continue
        o+=j if isinstance(j,list) else j.get('@graph',[j])
    return o
txt=lambda h:re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',re.sub(r'<(script|style).*?</\1>','',h,flags=re.S))))
def T(s):
    h,m=s.strip().split(':')[:2];return int(h)*60+int(m)
def span(a,b):
    a,b=T(a),T(b)
    if b in(1439,):b=1440
    if b<=a:b+=1440
    return [a,b]
def week(d):
    if not d:return [0]*7
    r=[]
    for i in range(7):
        s=sorted(d.get(i,[]));o=[]
        for x in s:
            if o and x[0]<=o[-1][1]:o[-1][1]=max(o[-1][1],x[1])
            else:o.append(x)
        r.append(o or 'x')
    return r
def phone(s):
    s=re.sub(r'\D','',s or '');s='0'+s[3:] if s.startswith('972') else s
    return s if re.fullmatch(r'0\d{8,9}|1\d{9}|\*?\d{4}',s) else ''
def links(l):
    ig=web=''
    for u in l or []:
        u=html.unescape(u if isinstance(u,str) else '')
        m=re.search(r'instagram\.com/([A-Za-z0-9_.]+)',u)
        if m and m[1] not in('p','reel','explore','agalatcafe.coffeetrail','stories'):ig=ig or m[1].rstrip('.')
        elif u.startswith('http') and not re.search(r'instagram|waze|google|happytlv|coffeetrail\.co\.il',u):web=web or u
    return ig,web
EN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];AB=['Su','Mo','Tu','We','Th','Fr','Sa']
def size(u):
    try:
        with urllib.request.urlopen(urllib.request.Request(u,headers=UA,method='HEAD'),timeout=20) as r:return int(r.headers.get('content-length') or 0)
    except Exception:return 0
def cover(x,h):
    """כתובת תמונת השער של העגלה באתר המקור, בגודל סביר. התמונה עצמה לא מועתקת."""
    for u in (x.get('image') or [])[:1]+(x.get('photos') or [])[:2]+(x.get('logo') or [])[:1]:
        u=html.unescape(u);b,e=u.rsplit('.',1)
        v=[(int(w),q) for q,w in re.findall(rf'({re.escape(b)}-(\d+)x\d+\.{e})',h) if 400<=int(w)<=1100]
        if v:return max(v)[1]
        if 0<size(u)<450000:return u
    return ''
def p_happy(h):
    if 1:
        x=next((i for i in ld(h) if i.get('geo')),None)
        if not x:return
        d={}
        for s in x.get('openingHoursSpecification',[]):
            if not s.get('opens') or not s.get('closes'):continue
            for k in s['dayOfWeek'] if isinstance(s['dayOfWeek'],list) else [s['dayOfWeek']]:d.setdefault(EN.index(k.split('/')[-1]),[]).append(span(s['opens'],s['closes']))
        b=txt(h);i=b.find('עוד עגלות קפה בסביבה');i=i if i>0 else b.find('עוד עגלות קפהבסביבה');b=b[:i if i>0 else None];a=b.find('☕עגלות קפה');own=b[max(a,0):]
        top=own[:own.find('שעות פתיחה') if 'שעות פתיחה' in own else 900]
        am={q['name'] for q in x.get('amenityFeature',[])};f=''
        if re.search(r'(?<!לא )כשרה?(?![א-ת])',top) and 'ללא תעודה' not in top:f+='k'
        if 'למהדרין' in top or 'מהדרין' in top:f+='m'
        for n,c in(('מתאים לילדים','K'),('ישיבה בחוץ','s'),('כלבים מותרים','g'),('שירותים','w')):
            if n in am:f+=c
        if '🅿️' in top:f+='P'
        if 'סגור זמנית' in own:f+='z'
        m=re.search(r'נבדק ב-(\d+)\.(\d+)\.(\d{4})',own);dt=f'{m[3]}-{int(m[2]):02}-{int(m[1]):02}' if m else ''
        g=re.search(r'★ ?([1-5](?:\.\d)?) בגוגל \(([\d,]+) ביקור',own)
        ig,web=links(x.get('sameAs'));ad=x.get('address',{})
        return dict(n=html.unescape(x['name']),a=float(x['geo']['latitude']),o=float(x['geo']['longitude']),t=ad.get('addressLocality',''),ad=ad.get('streetAddress',''),h=week(d),f=f,ph=phone(x.get('telephone')),ig=ig,w=web,u=x['url'],d=dt,pr=x.get('priceRange',''),im=x.get('image') if isinstance(x.get('image'),str) else '',rt=float(g[1]) if g else '',rv=int(g[2].replace(',','')) if g else '',rd=dt if g else '',s='h')
def p_trail(h):
    if 1:
        x=next((i for i in ld(h) if i.get('legalName') and '/coffeecart/' in i.get('url','')),None)
        if not x or x['url'].rstrip('/').endswith('-events'):return
        g=x.get('geo') or {}
        try:a,b=float(g.get('latitude')),float(g.get('longitude'))
        except Exception:return
        if not 29<a<34 or not 34<b<36.2:return
        d={}
        for s in x.get('openingHours',[]):
            m=re.match(r'(\w\w) (\d+:\d+)-(\d+:\d+)',s)
            if m:d.setdefault(AB.index(m[1]),[]).append(span(m[2],m[3]))
        n=lambda t:len(re.findall(f'/tag/{t}["/]',h));f=''
        for t,c in(('kosher','k'),('near-playgrounds','p')):
            if n(t)>2:f+=c
        for t,c in(('mehadrin','m'),('toilet','w'),('parking','P'),('parking-for-disabled','e'),('view-point','v'),('avoid-gluten','G'),('mamad','M'),('alcohol','A'),('near-the-beach','b')):
            if n(t):f+=c
        if re.search('סגור(ה)? זמנית',txt(h)[:4000]):f+='z'
        m=re.search(r'modified_time" content="([\d-]{10})',h);ad=x.get('address');ad=ad.get('streetAddress') or ad.get('address','') if isinstance(ad,dict) else ad or ''
        ig,web=links((x.get('sameAs') or [])+re.findall(r'href="(https?://(?:www\.)?instagram\.com/[^"]+)',h))
        return dict(n=html.unescape(x['name']),a=a,o=b,t='',ad=ad,h=week(d),f=f,ph=phone(x.get('telephone')),ig=ig,w=web,u=x['url'],d=m[1] if m else '',pr='',im=cover(x,h),s='c')
def happy():return pages('h','https://www.happytlv.com/sitemap.xml','/happycoffee/',p_happy)
def trail():return pages('c','https://coffeetrail.co.il/job_listing-sitemap.xml','/coffeecart/',p_trail)
STOP={'עגלת','קפה','עגלה','של','cafe','coffee','truck','caffe','פודטראק','food','cart','the','ה','קופי','בר','טראק'}
ALIAS=[re.compile(p,re.I) for p in('בארקה|baraka','ooh|אוללה','serve|סרב','square|סקוו','alma|אלמה')]
def norm(s):
    s=re.sub(r"[\"'״׳’`´]",'',s.lower());w=re.findall(r'[א-תa-z0-9é]+',s);return [q for q in w if q not in STOP] or w
def same(x,y):
    k=km(x,y)
    if k>3:return 0
    if k<.06 and x['s']!=y['s'] and 'a' not in x['f']+y['f']:return 1.2
    if k<(3 if 'a' in x['f']+y['f'] else .3) and any(p.search(x['n']) and p.search(y['n']) for p in ALIAS):return 1.3
    nx,ny=norm(x['n']),norm(y['n']);jx,jy=''.join(nx),''.join(ny)
    r=max(difflib.SequenceMatcher(None,jx,jy).ratio(),.95 if set(nx)&set(ny)&{q for q in nx if len(q)>2} and k<1.2 else 0,.9 if min(len(jx),len(jy))>3 and(jx in jy or jy in jx) else 0)
    if x['ig'] and x['ig'].lower()==y['ig'].lower() and k<1:r+=.6
    if x['ph'] and x['ph']==y['ph'] and k<1:r+=.4
    lim=.95 if y['f'].find('a')>=0 or x['f'].find('a')>=0 else .72
    return r-k*.06 if r>=min(lim,.72) and(k<3 if r>.85 else k<.8) else 0
def km(x,y):return math.hypot((x['a']-y['a'])*111.2,(x['o']-y['o'])*111.2*math.cos(math.radians(x['a'])))
TOWN=json.load(open(f'{ROOT}/data/towns.json'))
def town(c):return min(TOWN,key=lambda t:(t[1]-c['a'])**2+((t[2]-c['o'])*.85)**2)[0]
NAMES={t[0]:t for t in TOWN}
def fixtown(c):
    t=re.sub(r'\s*-\s*','-',c['t']).replace('קרית ','קריית ').strip()
    if t in NAMES:return t
    near=[n for n,a,o,*_ in TOWN if km(c,dict(a=a,o=o))<7]
    m=difflib.get_close_matches(t,near,1,.8) if t else []
    return m[0] if m else town(c)
def region(a,o):
    if a<31.0:return 'הערבה, הר הנגב ואילת'
    if a<31.55 or a<31.72 and o<34.72:return 'נגב ועוטף עזה'
    if a>=32.68 and o>=35.62:return 'גולן'
    if a>=32.76 and o>=35.02 or a>=32.68 and o>=35.48:return 'גליל וכנרת'
    if a>=32.42:return 'חוף הכרמל ומנשה' if o<35.06 else 'עמקים וגלבוע'
    if a>=31.95 and o>=35.03:return 'שומרון ובקעה'
    if a>=32.125:return 'שרון'
    if a>=31.94:return 'גוש דן ומרכז'
    return 'שפלה ומודיעין' if o<35.04 else 'ירושלים, יהודה וים המלח'
def clean(s):
    s=re.sub(r',? ?(Israel|ישראל|Northern District|Haifa District|Central District|Southern District|Jerusalem Governorate.*)','',s or '').strip(' ,')
    if re.search('[A-Za-z]',s):s=', '.join(q.strip() for q in s.split(',') if re.search('[א-ת]',q) and not re.search('[A-Za-z]{3}',q))
    return s if re.search('[א-ת]{2}',s) else ''
known=lambda c:any(c['h'])
def main():
    H,C=happy(),trail();print('happytlv',len(H),'coffeetrail',len(C))
    if len(H)<200 or len(C)<200:sys.exit('מקור לא נטען כמו שצריך, משאיר את הנתונים הקודמים')
    pairs=sorted(((same(x,y),i,j) for i,x in enumerate(C) for j,y in enumerate(H)),reverse=True);ui,uj={},set()
    for s,i,j in pairs:
        if s<.66:break
        if i not in ui and j not in uj:ui[i]=j;uj.add(j)
    out=[]
    def join(x,y):
        a,b=(y,x) if y['d']>x['d'] and known(y) or not known(x) else (x,y)
        r=dict(x);r['h'],r['d']=(a['h'],a['d']) if known(a) else (b['h'],b['d'])
        r['f']=''.join(sorted((set(x['f'])|set(y['f']))-{'z','a'}|({'z'} if 'z' in max(x,y,key=lambda q:q['d'])['f'] else set())|({'a'} if 'a' in x['f'] and 'a' in y['f'] else set())))
        if 'a' in x['f'] and 'a' not in y['f']:r['a'],r['o']=y['a'],y['o']
        for k in('rt','rv','rd'):r[k]=y.get(k) or x.get(k,'')
        for k in('ph','ig','w','pr','t','im'):r[k]=x.get(k) or y.get(k,'')
        r['ad']=clean(x['ad']) or clean(y['ad']);r['u2']=y['u'] or x.get('u2','');r['u']=x['u'] or y['u'];return r
    for i,x in enumerate(C):out.append(join(x,H[ui[i]]) if i in ui else x)
    out+=[y for j,y in enumerate(H) if j not in uj]
    # עגלות וכתבות שנאספו ידנית
    E=json.load(open(f'{HERE}/extra.json'));add=[]
    for e in E:
        e={**dict(ad='',ph='',ig='',w='',u='',pr='',f='',im='',s='e'),**e}
        m=max(out,key=lambda c:same(c,e))
        if same(m,e)>.6:out[out.index(m)]=join(m,e)
        elif not e.get('only'):add.append(e)
    out+=add
    out=[c for c in out if not re.search('מאפיית קצרין|בלום ישראל',c['n'])]
    R=[]
    for c in out:
        t0=c['t'];c['t']=fixtown(c);ad=', '.join(q for q in (x.strip() for x in re.sub(r'\b\d{7}\b','',clean(c['ad'])).split(',')) if q and q not in(c['t'],t0,'סוף','פארק','כפר','ישראל'));ad=re.sub(rf"(^|, ?){re.escape(c['t'])}$",'',ad).strip(' ,')
        if re.search('פודטראק|פוד טראק|truck|בורגר',c['n'],re.I) and not re.search('קפה|coffee|cafe',c['n'],re.I):c['f']+='t'
        h=list(c['h'])
        if 'k' in c['f'] and h[6]==0:h[6]='k'
        n=re.sub(r'\s+',' ',c['n']).strip(' -–|')
        v=dict(n=n,a=round(c['a'],5),o=round(c['o'],5),t=c['t'],ad=ad,r=region(c['a'],c['o']),h=h,f=''.join(sorted(set(c['f']))),ph=c['ph'],ig=c['ig'],w=c['w'],u=c['u'],u2=c.get('u2',''),d=c['d'],pr=c['pr'],im=c.get('im',''),rt=c.get('rt',''),rv=c.get('rv',''),rd=c.get('rd',''))
        R.append({k:q for k,q in v.items() if q not in('',None) or k=='f'})
    R.sort(key=lambda c:(-c['a'],c['n']))
    json.dump(dict(updated=datetime.date.today().isoformat(),carts=R),open(f'{ROOT}/data/carts.json','w'),ensure_ascii=False,separators=(',',':'))
    print('carts',len(R),'hours',sum(any(isinstance(d,list) for d in c['h']) for c in R),'any',sum(any(c['h']) for c in R),'rating',sum('rt' in c for c in R),'photo',sum('im' in c for c in R),'phone',sum('ph' in c for c in R),'ig',sum('ig' in c for c in R),'contact',sum('ph' in c or 'ig' in c or 'w' in c for c in R),'matched',len(ui))
    return R,H,C,ui,uj
if __name__=='__main__':main()
