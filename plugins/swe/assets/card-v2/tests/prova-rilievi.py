# Prove della pagina (S234, S235). Si lanciano con tests/run.sh, che prepara la cartella e il server.
import json,copy,subprocess,sys,os
from playwright.sync_api import sync_playwright as P
MOCK="""window.__cb=[];const S_=t=>({exists:!!t,data:()=>JSON.parse(t),metadata:{fromCache:false}});window.claude={use:async n=>n!=='db'?null:({doc:p=>({get:async()=>{if(window.__giu)throw 1;return S_(await window.leggi())},set:async d=>{if(window.__giu)throw 1;await window.scrivi(JSON.stringify(d))},onSnapshot:f=>{window.__cb.push(f);window.leggi().then(t=>window.arriva(t))}})})};
window.arriva=t=>{if(!window.__sordo)window.__cb.forEach(f=>f(S_(t)))}"""
card=json.load(open('./card.json'));dati=json.load(open('./dati.json'));ok=[];json.dump(dati,open('/tmp/dati.json','w'))
def c(n,x,extra=''): ok.append(bool(x));print('OK ' if x else 'NO ',n,extra)
with P() as p:
    b=p.chromium.launch()
    class A:
        def __init__(s): s.t='';s.coda=False;s.g=[];s.er=[]
        def apri(s,js='',m=None,d=None,ch=False):
            m=m or {**card,'chiusura':ch}
            x=b.new_context(viewport={'width':1100,'height':900});g=x.new_page();g.on('pageerror',lambda e:s.er.append(str(e)));g.expose_binding('scrivi',lambda q,t:s.w(t));g.expose_binding('leggi',lambda q:s.t);g.add_init_script(MOCK+';'+js)
            if m:g.route('**/card.json',lambda r:r.fulfill(json=m))
            if d:g.route('**/dati.json',lambda r:r.fulfill(json=d))
            g.goto('http://localhost:8123/');g.wait_for_timeout(600);s.g.append(g);return g
        def w(s,t): s.t=t;s.coda=True
        def giro(s,n=4):
            for _ in range(n):
                for g in s.g: g.wait_for_timeout(350)
                if s.coda:
                    s.coda=False
                    for g in s.g: g.evaluate("t=>window.arriva(t)",s.t)
        @property
        def d(s): return json.loads(s.t)
    # 1 stato sconosciuto, pochi punti
    for st in ['DA_CONSEGNARE','INCONCLUSIVO']:
        d=copy.deepcopy(dati);d['scrivanie'][0]['stato']=st;d['andamento']=d['andamento'][:2];a=A();g=a.apri(d=d);g.fill('#note','x');a.giro(2);c('1 stato '+st,a.t and a.d['note']=='x' and not g.is_visible('#rotta'))
    d=copy.deepcopy(dati);d['corsie'][0]['ids']=['L99.9'];a=A();g=a.apri(d=d);g.fill('#note','x');a.giro(2);c('1b sezione rotta, note salve',a.t and a.d['note']=='x' and g.is_visible('#rotta'),g.inner_text('#rotta')[:60])
    # 2 account giu'
    a=A();g=a.apri();g.evaluate("window.__giu=true");g.click('#ok');g.wait_for_timeout(900);t=g.inner_text('#esito');c('2 account giu',"solo in questo browser" in t);g.evaluate("window.__giu=false");g.wait_for_timeout(15600);c('2b riprova da sola',a.t and a.d['conferma'] and 'sul tuo account. Torna' in g.inner_text('#esito'))
    # 3 orologio avanti
    a=A();pc=a.apri("const N=Date.now;Date.now=()=>N()+180000;");tel=a.apri();a.giro();pc.fill('#note','dal PC');a.giro();tel.fill('#note','corretta dal telefono');a.giro();c('3A correzione dal telefono',a.d['note']=='corretta dal telefono' and pc.input_value('#note')=='corretta dal telefono')
    pc.click('#ok');a.giro();tel.click('#t-decisioni');tel.click('#dec-prima-nt');a.giro();c('3B conferma decade','premi di nuovo' in pc.inner_text('#esito') or not a.d['conferma'],pc.inner_text('#esito')[:50])
    tel.click('#ok');a.giro();c('3C il telefono puo confermare','sul tuo account. Torna' in tel.inner_text('#esito'))
    json.dump({'data':a.d},open('/tmp/doc.json','w'));json.dump(card,open('/tmp/cc.json','w'));r=lambda f:json.loads(subprocess.run(['node','./leggi-conferma.mjs',f,'/tmp/doc.json'],capture_output=True,text=True).stdout)
    x=r('/tmp/cc.json');c('4 lettore VALIDA',x['esito']=='VALIDA' and x['scelte']['prima']['scelta']=='NinjaTrader')
    m=copy.deepcopy(card);m['decisioni'][0]['op'][0]['poi']+=' altro';json.dump(m,open('/tmp/cc.json','w'));c('4b lettore SUPERATA',r('/tmp/cc.json')['esito']=='SUPERATA')
    # 5 telefono scrive mentre il PC dorme
    a=A();pc=a.apri();a.giro();pc.fill('#voce','v');a.giro();pc.evaluate("window.__sordo=true");tel=a.apri();a.giro();tel.fill('#note','dal telefono');a.giro();pc.click('#t-decisioni');pc.fill('#ist-docs','dal PC');a.giro();c('5 niente sovrascritto',a.d['note']=='dal telefono' and a.d['ist'].get('docs')=='dal PC')
    # 6 altra sessione
    a=A();old={'v':1,'id':'predator-S233','note':'vecchia','ts':9e12,'tm':{'note':9e12}};a.t=json.dumps(old);g=a.apri();c('6 altra sessione ignorata',g.input_value('#note')=='')
    # 7 opzione tolta
    a=A();g=a.apri();g.click('#t-decisioni');g.click('#dec-docs-quasi');a.giro();m=copy.deepcopy(card);m['decisioni'][0]['op'].pop(1);g.route('**/card.json',lambda r:r.fulfill(json=m));g.reload();g.wait_for_timeout(700);c('7 opzione tolta','non esiste più' in g.inner_text('#dec') and not a.er,a.er)
    # 9 segreti
    a=A();g=a.apri();g.click('#t-decisioni')
    for s in ['password: prova123','la password è Pippo99','{"password": "abcd"}','token Telegram: 123456789:AAabcdefghijkl','Authorization: Bearer abc.def-ghijklmnop','ghs_abcdefghijklmnop','gsk_abcdefghijklmnop','postgres://u:pw12@host']:
        g.fill('#ist-docs',s);g.wait_for_timeout(800);ls=g.evaluate("JSON.stringify(localStorage)");c('9 blocca '+s[:22],g.is_visible('#segreto') and g.is_disabled('#ok') and s[:12] not in ls and (not a.t or a.d['ist'].get('docs','')!=s))
    for s in ['la password va cambiata','punto chiave: partire da TradingView','controlla i token usati oggi','codice: L11.96 da rivedere']:
        g.fill('#ist-docs',s);g.wait_for_timeout(100);c('9 lascia '+s[:24],not g.is_visible('#segreto'))
    a=A();g=a.apri();g.click('#t-decisioni');g.locator('#ist-docs').press_sequentially('bozza password: prova123',delay=60);a.giro(3);ls=g.evaluate("JSON.stringify(localStorage)");c('11 tasto per tasto','prova' not in ls and 'prova' not in a.t,a.d['ist'])
    a=A();g=a.apri();g.fill('#note','password: vedi gestore');g.click('#innocuo');a.giro(3);g.reload();g.wait_for_timeout(700);g.check('#mano-guarda');a.giro(3);g.reload();g.wait_for_timeout(700);c('12 testo approvato resta',g.input_value('#note')=='password: vedi gestore' and a.d['note']=='password: vedi gestore')
    ch=json.load(open('./chiusura.json'));json.dump(dati,open('/tmp/dati.json','w'))
    a=A();g=a.apri();g.fill('#note','inizio password: obbligatoria e fine');g.click('#innocuo');a.giro(2);g.locator('#note').press_sequentially('x');a.giro(2);c('12b testo approvato non si accorcia','e fine' in a.d['note'],a.d['note'])
    def lett(d,ch=None):
        x=lett0(d,ch);return {**x,'esito_ch':x['esito'],'esito':x['apertura']['esito'],'perche':x['apertura']['perche']}
    def lett0(d,ch=None): json.dump(d,open('/tmp/doc.json','w'));json.dump(card,open('/tmp/cc.json','w'));json.dump(ch or globals()['ch'],open('/tmp/ch.json','w'));return json.loads(subprocess.run(['node','./leggi-conferma.mjs','/tmp/cc.json','/tmp/doc.json','/tmp/ch.json'],capture_output=True,text=True).stdout)
    a=A();g=a.apri();g.fill('#note','n1');g.click('#t-decisioni');g.click('#dec-prima-nt');g.click('#ok');a.giro(3);x=lett(a.d);c('13 lettore pulito VALIDA',x['esito']=='VALIDA' and x['voci_della_sessione'],x['perche'])
    for k,val in [('note','altro'),('voce','v'),('ordine',['forge']),('dec',{}),('cons',{'pari':False}),('presa',{'L11.62':False}),('aiuti',{'codex':False}),('pull','Da fare')]:
        d=a.d;d[k]=val;x=lett(d);c('13 cambiato '+k,x['esito']=='SUPERATA')
    d=a.d;d.pop('visto');c('13 senza copia',lett(d)['esito']=='SUPERATA')
    m={**copy.deepcopy(card),'chiusura':False};a=A();g=a.apri();g.click('#t-decisioni');g.click('#dec-docs-quasi');a.giro();m['decisioni'][0]['op'].pop(1);g.route('**/card.json',lambda r:r.fulfill(json=m));g.reload();g.wait_for_timeout(700);g.click('#ok');a.giro(3);json.dump(a.d,open('/tmp/doc.json','w'));json.dump(m,open('/tmp/cc.json','w'));c('14 opzione tolta poi conferma',r('/tmp/cc.json')['esito']=='VALIDA')
    # 15 riquadri
    a=A();g=a.apri();g.click('#ok');a.giro(2);n0=g.evaluate("document.body.scrollHeight");g.click('#ch-tutto');n1=g.evaluate("document.body.scrollHeight");g.click('#ch-oggi-1');a.giro(2);c('15 chiudi tutto e riapri uno',n1<n0/2 and not g.is_visible('#note') and a.d['conferma'],(n0,n1));g.reload();g.wait_for_timeout(700);c('15b resta chiuso dopo la ricarica',not g.is_visible('#note'))
    g.click('#t-decisioni');g.click('#ch-dec-docs');c('15c decisione chiusa mostra la scelta',g.is_visible('.dec.chiuso .scelta') and not g.is_visible('#ist-docs'),g.inner_text('.dec.chiuso'));g.keyboard.press('Control+k');g.fill('#qk','documenti di studio');g.keyboard.press('Enter');g.wait_for_timeout(200);c('15d la ricerca riapre',g.is_visible('#ist-docs'))
    g.click('#t-lotti');c('15e lotto finito chiuso',g.locator('.lot.chiuso').count()==sum(l['stadio']>=4 for l in card['lotti']));g.click('#t-oggi');g.click('#ch-tutto');g.wait_for_timeout(100);g.click('#t-roadmap');g.click('#ch-tutto');g.click('#ch-tutto');g.wait_for_timeout(300);c('15f grafico dopo la riapertura',g.locator('#graf path').count()>2)
    # 16 chiusura
    P_=lambda e:[x['id'] for x in ch['promesse'] if x['esito']==e]
    a=A();g=a.apri(ch=True);a.giro(2);c('16 parte dalla chiusura, un solo pulsante',g.get_attribute('#t-chiusura','aria-selected')=='true' and g.inner_text('#ok')=='Conferma chiusura' and g.inner_text('#ok2')=='Conferma chiusura' and not g.locator('text=Salva le mie scelte').count())
    c('16a lavori eseguiti in verde',g.locator('#p-chiusura .verde').count()==len(P_('fatto'))+len(ch['extra']) and g.is_visible('.verde'),g.inner_text('#fattot'))
    tr=[g.locator('#fine-'+k+'-prossima').is_visible() for k in P_('non')+P_('rinviato')];c('16b porta a S235 su ogni cosa non finita',all(tr) and 'S235' in g.inner_text('#fine-'+P_('rinviato')[0]+'-prossima'),len(tr))
    c('16c note gia scritte',all(g.input_value('#ft-'+k) for k in P_('non')+P_('rinviato')) and g.input_value('#ft-prossima')==ch['notaFinale'])
    g.click('#t-oggi');c('16d in Oggi e Decisioni la stessa scelta, bloccate le altre',g.locator('#p-oggi [id^=oggi-]').count()>=3 and g.locator('#cz-oggi input:not([disabled])').count()==0 and g.is_visible('#notac'));g.click('#t-decisioni');c('16e',g.locator('[id^=deci-]').count()>=3 and g.locator('#dec [id^=dec-]:not([disabled])').count()==0 and 'Decisa' in g.inner_text('#dec') and g.locator('#t-decisioni .chip, #t-decisioni i, #t-decisioni span').count()==0,g.inner_text('#t-decisioni'))
    g.click('#deci-dec-docs-prossima');g.click('#t-chiusura');c('16f scelta condivisa',g.get_attribute('#fine-dec-docs-prossima','aria-pressed')=='true')
    g.locator('#ft-note').press_sequentially('AGGIUNTA ');g.click('#fine-dec-corsia-contesta');g.fill('#ft-dec-corsia','manca una voce');g.click('#ok2');a.giro(3);d=a.d;x=lett(d)['chiusura'];c('16g confermata e letta',x['valida'] and x['scelte']['dec-docs']['scelta']=='prossima' and 'AGGIUNTA' in x['scelte']['note']['nota'] and x['scelte']['note']['nota_di']=='Luke' and x['scelte']['forge']['nota_di']=='coordinatore' and x['scelte']['dec-corsia']['scelta']=='contesta' and x['nota_finale']['di']=='coordinatore' and 'Chiusura confermata' in g.inner_text('#esito2') and g.locator('.passo.si').count()==2,x['perche'])
    h2=copy.deepcopy(ch);h2['promesse'][-1]['nota']='cambiata';c('16h nota cambiata dopo, non vale',not lett(d,h2)['chiusura']['valida']);d2=copy.deepcopy(d);d2['id']='altra-S7';c('16i altra scrivania',not lett(d2)['chiusura']['valida'])
    q=g.locator('#ch-doc input');c('18 documenti',q.count()==9 and g.locator('#ch-doc input:disabled').count()==7);g.uncheck('#doc-LESSONS_LEARNED-md');a.giro(2);c('18b cambio dopo la conferma','premi di nuovo' in g.inner_text('#esito2') and a.d['confermaF']);g.check('#doc-LESSONS_LEARNED-md');a.giro(2);c('18c tornando indietro vale di nuovo','Chiusura confermata' in g.inner_text('#esito2') and lett(a.d)['chiusura']['valida'])
    g.fill('#ft-prossima','password: prova123');a.giro(2);c('16l segreto bloccato','prova123' not in a.t and g.is_disabled('#ok2'))
    h2['id']='predator-S233';a2=A();g2=a2.apri(ch=True);g2.route('**/chiusura.json',lambda q:q.fulfill(json=h2));g2.reload();g2.wait_for_timeout(700);c('16m chiusura di un altra sessione nascosta',g2.locator('#t-chiusura').count()==0 and g2.is_visible('#rotta'))
    a=A();g=a.apri();g.click('#ok');a.giro(2);k=a.d['conferma'];g.uncheck('#cz-cardprima');a.giro(2);z=a.d['conferma']==k and 'premi di nuovo' in g.inner_text('#esito');g.check('#cz-cardprima');a.giro(2);c('19 un clic non cancella la conferma',z and 'premi di nuovo' not in g.inner_text('#esito') and lett(a.d)['esito']=='VALIDA')
    g.click('#pick-card') if not g.is_visible('#ist-p-card') else None;g.fill('#ist-p-card','una cosa alla volta');g.click('#ok');a.giro(2);c('19b istruzione per priorita',list(lett(a.d)['istruzioni_per_priorita'].values())==['una cosa alla volta'])
    # 27 in chiusura cio' che era dell'apertura non sembra da fare (S238)
    a=A();g=a.apri();g.fill('#note','Zip: prima lo studio');g.fill('#voce','voce vecchia');g.click('#pick-card') if not g.is_visible('#ist-p-card') else None;g.fill('#ist-p-card','istruzione vecchia');g.click('#ok');a.giro(2);g.context.close();a.g=[];ch27={**copy.deepcopy(ch),'generato':'2100-01-01T00:00:00Z','apertura':{'note':'Zip: prima lo studio','voce':'voce vecchia','righe':1,'serve':['guarda']}};next(p for p in ch27['promesse'] if p['id']=='card')['esito']='fatto'
    g=a.apri(ch=True);g.route('**/chiusura.json',lambda q:q.fulfill(json=ch27));g.reload();g.wait_for_timeout(700);g.click('#t-oggi');c('27 nota dell apertura fuori dalle cose nuove',g.input_value('#note')=='' and g.input_value('#voce')=='' and 'non è da fare' in g.inner_text('#notaap summary') and 'Zip' in g.locator('#notaap p').text_content() and 'voce vecchia' in g.locator('#notaap p').text_content() and 'solo per la chiusura' in g.inner_text('#notel'))
    c('27b niente richieste vecchie',not g.is_visible('#sg') and not g.is_visible('#cons') and not g.is_visible('#cz-oggi') and g.locator('#prio input:not([disabled])').count()==0)
    fp={p['id'] for p in ch27['promesse'] if p['esito']=='fatto'};t27=g.evaluate("[...document.querySelectorAll('#prio .p')].map(p=>[p.querySelector('.pick').id.slice(5),p.querySelector('.pick .mut').textContent])");c('27c priorita finita: tutti i passi fatti',any(i in fp for i,_ in t27) and all(x.split(' di ')[0]==x.split(' di ')[1] for i,x in t27 if i in fp),t27)
    tt=g.locator('#testo').text_content();c('27d nel testimone niente nota vecchia','Zip: prima' not in tt and 'voce vecchia' not in tt and 'istruzione vecchia' not in tt and 'Consigli' not in tt);c('27h voci dell apertura non modificabili',not g.is_visible('#presa'))
    g.click('#t-chiusura');g.click('#ok2');a.giro(3);x=lett0(a.d,ch27);c('27e lettore: conferma valida e nessuna nota nuova',x['esito']=='VALIDA' and x['note']=='' and x['voce_nuova']=='' and x['gia_lavorate_in_apertura']['note']=='Zip: prima lo studio',x['perche'])
    ch27['generato']='2020-01-01T00:00:00Z';g.reload();g.wait_for_timeout(700);g.evaluate('1');g.click('#t-oggi');g.fill('#note','');g.locator('#note').press_sequentially(' nota di oggi',delay=30);a.giro(2);c('27f la nota nuova si scrive e la vecchia resta a parte',a.d['note']==' nota di oggi' and a.d['visto']['note']=='Zip: prima lo studio' and g.input_value('#note')==' nota di oggi' and lett0(a.d,ch27)['note']==' nota di oggi' and 'premi di nuovo' in g.inner_text('#esito'),a.d['note']);g.fill('#voce','voce vecchia');a.giro(2);c('27i incollata uguale in chiusura: resta',g.input_value('#voce')=='voce vecchia' and lett0(a.d,ch27)['voce_nuova']=='voce vecchia');c('27g nessun errore di pagina',not a.er,a.er[:2])
    # 17 scrivania senza registri dell'Hub
    m=json.load(open(os.environ['PROVA']+'/card.json'));d=json.load(open(os.environ['PROVA']+'/dati.json'));a=A();g=a.apri(m=m,d=d);T=[x.split('\n')[0] for x in g.locator('[role=tab]').all_inner_texts()];c('17 schede di una scrivania',T==['Oggi','Lotti','Controlli','Checklist','Roadmap','Contesto'] and not g.is_visible('#rotta'),T)
    for i in ['lotti','controlli','checklist','roadmap','ecosistema','oggi']: g.click('#t-'+i);g.screenshot(path=f'/tmp/p-{i}.png',full_page=True)
    vuote=g.evaluate("[...document.querySelectorAll('#p-oggi section.box')].filter(s=>!s.hidden).map(s=>s.querySelector('h2').textContent)");g.check('.p.on input >> nth=0');g.fill('#ist-p-p0-desk-con-luke','piano');g.click('#ok');a.giro(3);c('17b si usa e si salva',a.d['id']=='prova-S7' and a.d['conferma'] and 'Confermata' in g.inner_text('#esito') and not a.er,vuote);json.dump(d,open('/tmp/dati.json','w'));json.dump(m,open('/tmp/cc.json','w'));json.dump(a.d,open('/tmp/doc.json','w'));x=r('/tmp/cc.json');json.dump(dati,open('/tmp/dati.json','w'));c('17c il lettore vale anche li',x['esito']=='VALIDA' and x['istruzioni_per_priorita'],x['perche'])
    # 20 barra in alto: si ridisegna solo per un punto nuovo
    M20={**copy.deepcopy(card),'chiusura':False,'giaAperta':False};M20['priorita'][0]['passi'][2].update(chi='tu',fatto=False);k0=M20['priorita'][0]['passi'][2]
    a=A();g=a.apri(m=M20);g.evaluate("window.__n=0;new MutationObserver(l=>window.__n+=l.filter(x=>x.type==='childList').length).observe(document.getElementById('linea'),{childList:true})")
    g.click('#t-decisioni');g.click('#t-oggi');g.check('#cz-oggi input >> nth=0') ;g.fill('#note','ciao');a.giro(2);c('20 un clic qualunque non rifà la barra',g.evaluate('window.__n')==0,g.evaluate('window.__n'))
    n0=g.locator('#linea li').count();g.click('#ok');a.giro(2);c('20b la conferma compare nella barra','Card confermata' in g.inner_text('#linea') and g.locator('#linea li').count()==n0+1 and g.locator('#linea li.nuovo').count()==1,g.inner_text('#linea')[-60:])
    if not g.is_visible('#passo-card-'+k0['id']): g.click('#pick-card')
    g.check('#passo-card-'+k0['id']);a.giro(2);c('20c anche un passo spuntato',k0['t'] in g.inner_text('#linea'))
    # 21 avviso alla chat
    MC="window.__av=[];const U_=window.claude.use;window.claude.use=async n=>n==='mcp'?(window.__nomcp?null:{callTool:async(s,t,i)=>{window.__av.push([s,t,i]);if(window.__err)throw{code:window.__err}}}):U_(n);"
    M21={**M20,'avvio':{'trigger':'trig_prova'}};a=A();g=a.apri(js=MC,m=M21);g.fill('#note','testo mio');a.giro(2);c('21 senza clic nessun avviso',g.evaluate('window.__av.length')==0)
    g.click('#ok');a.giro(3);v=g.evaluate('window.__av');c('21b un clic, un avviso',len(v)==1 and v[0][0]=='Claude Code Remote' and v[0][1]=='fire_trigger' and v[0][2]=={'trigger_id':'trig_prova'},v)
    c('21c lo dice',"parte in chat da solo" in g.inner_text('#esito') and 'Claude avvisato' in g.inner_text('#linea') and a.d['avviso']['ok'],g.inner_text('#esito'))
    g.click('#ok');g.click('#ok');a.giro(3);c('21d ripremere non avvisa due volte',g.evaluate('window.__av.length')==1);json.dump({'data':a.d},open('/tmp/doc.json','w'));json.dump(M21,open('/tmp/cc.json','w'));c('21e il lettore la dà valida',r('/tmp/cc.json')['esito']=='VALIDA')
    g2=a.apri(js=MC,m=M21);a.giro(2);c('21f un altro dispositivo non avvisa di nuovo',g2.evaluate('window.__av.length')==0 and 'parte in chat' in g2.inner_text('#esito'))
    g.fill('#note','cambiata');a.giro(2);c('21g cambiata dopo: chiede di confermare','premi di nuovo' in g.inner_text('#esito'));g.click('#ok');a.giro(3);c('21h nuova conferma, nuovo avviso',g.evaluate('window.__av.length')==2)
    for cod,js in [('server_not_connected',"window.__err='server_not_connected';"),('server_unavailable',"window.__err='server_unavailable';"),('assente','window.__nomcp=true;')]:
        a=A();g=a.apri(js=MC+js,m=M21);g.click('#ok');a.giro(3);t=g.inner_text('#esito');z=('Non so se' if cod=='server_unavailable' else 'avviso non è partito') in t and '«fatto»' in t and g.is_visible('#riprova') and a.d['conferma'];g.evaluate("window.__err='';window.__nomcp=false");g.click('#riprova');a.giro(3);c('21i avviso fallito, '+cod,z and 'parte in chat' in g.inner_text('#esito') and not g.is_visible('#riprova'),t)
    a=A();g=a.apri(js=MC.replace('throw{code:window.__err}','throw{code:window.__err,message:"causa <b>vera</b>"}')+"window.__err='tool_error';",m=M21);g.click('#ok');a.giro(3);t=g.inner_text('#esito');c('21k rifiuto del servizio: si legge la causa vera',"causa <b>vera</b>" in t and g.is_visible('#riprova'),t)
    a=A();g=a.apri(js=MC,m=M21);g.evaluate('window.__giu=true');g.click('#ok');g.wait_for_timeout(900);z=g.evaluate('window.__av.length')==0;g.evaluate('window.__giu=false');g.wait_for_timeout(15600);a.giro(2);c('21l account giù: prima salva, poi avvisa',z and g.evaluate('window.__av.length')==1)
    a=A();g=a.apri(js=MC,m={**M21,'chiusura':True});g.click('#ok2');a.giro(3);v=g.evaluate('window.__av');c('21m anche la chiusura avvisa',len(v)==1 and v[0][2]=={'trigger_id':'trig_prova'} and 'Chiusura confermata' in g.inner_text('#linea') and 'parte in chat' in g.inner_text('#esito2'))
    # 22 toccare la scelta gia' accesa dopo la conferma (successo davvero in S235)
    a=A();g=a.apri(m=M20);g.click('#ok');a.giro(2);g.click('#t-decisioni');d0=card['decisioni'][0];g.click(f"#dec-{d0['id']}-{d0['prop']}");a.giro(2);json.dump({'data':a.d},open('/tmp/doc.json','w'));json.dump(M20,open('/tmp/cc.json','w'));x=r('/tmp/cc.json');c('22 stessa scelta, conferma valida',a.d['dec'] and x['esito']=='VALIDA' and 'premi di nuovo' not in g.inner_text('#esito'),x['perche'])
    alt=next(o['v'] for o in d0['op'] if o['v']!=d0['prop']);g.click(f"#dec-{d0['id']}-{alt}");a.giro(2);json.dump({'data':a.d},open('/tmp/doc.json','w'));c('22b scelta diversa, superata',r('/tmp/cc.json')['esito']=='SUPERATA')
    # 23 rilievi dei revisori S235: pagina e lettore dicono la stessa cosa
    def pari(n,g,a,m,atteso):
        a.giro(2);json.dump({'data':a.d},open('/tmp/doc.json','w'));json.dump(m,open('/tmp/cc.json','w'));x=r('/tmp/cc.json');pg='premi di nuovo' not in g.inner_text('#esito');c(n,pg==(x['esito']=='VALIDA')==atteso,(pg,x['esito'],x['perche']))
    a=A();g=a.apri(js=MC,m=M21);g.click('#ok');a.giro(3);v=next(v['id'] for v in dati['voci'] if v['stato']=='aperta' and v['id'].startswith('L11.') and v['id'] not in str(M21['consigli']))
    g.click('#t-checklist');g.fill('#cerca',v);g.click(f'#lista [id="presa-{v}"]');pari('23 voce aggiunta dopo',g,a,M21,False);g.click(f'#lista [id="presa-{v}"]');pari('23b aggiunta e tolta: vale ancora',g,a,M21,True)
    g.click('#t-decisioni');g.fill('#ist-docs','x');pari('23c istruzione scritta dopo',g,a,M21,False);g.fill('#ist-docs','');pari('23d istruzione cancellata: vale ancora',g,a,M21,True)
    g.click('#t-oggi');g.fill('#note','poi');g.click('#ok');g.fill('#note','poi ancora');a.giro(3);c('23e conferma decaduta prima del salvataggio: nessun avviso',g.evaluate('window.__av.length')==1,g.evaluate('window.__av.length'))
    a=A();g=a.apri(m=M20);g.click('#pick-card') if not g.is_visible('#ist-p-card') else None;g.fill('#ist-p-card','orfana');g.click('#ok');a.giro(2);m=copy.deepcopy(M20);m['priorita']=[p for p in m['priorita'] if p['id']!='card'];g.route('**/card.json',lambda q:q.fulfill(json=m));g.reload();g.wait_for_timeout(700);g.click('#ok');pari('23f istruzione orfana non blocca',g,a,m,True)
    m=copy.deepcopy(M20);m['aiuti'][1]['si']=not m['aiuti'][1]['si'];a=A();g=a.apri(m=M20);g.click('#ok');a.giro(2);g.route('**/card.json',lambda q:q.fulfill(json=m));g.reload();g.wait_for_timeout(700);pari('23g proposta cambiata dopo la conferma',g,a,m,False)
    a=A();g=a.apri();g.click('#ok');a.giro(2);x=lett0(a.d,ch);c('23h apertura confermata, chiusura no: ASSENTE',x['esito']=='ASSENTE' and x['apertura']['esito']=='VALIDA' and x['conferma_di']=='chiusura',x['esito'])
    a=A();g=a.apri(ch=True);g.click('#ok2');a.giro(3);x=lett0(a.d,ch);c('23i chiusura confermata, apertura mai fatta con la v2: VALIDA',x['esito']=='VALIDA' and x['apertura']['esito']=='ASSENTE',x['esito'])
    a=A();g=a.apri(ch=True);f=g.locator('#ft-prossima');f.fill('');f.press_sequentially('uno');a.giro(3);g.keyboard.type(' due');a.giro(2);n_=g.locator('#ft-note');n_.fill('');n_.press_sequentially('tre');a.giro(3);g.keyboard.type(' quattro');a.giro(2);c('23l il cursore resta dopo il salvataggio',a.d['fineT'].get('prossima')=='uno due' and a.d['fineT'].get('note')=='tre quattro',a.d['fineT'])
    a=A();g=a.apri(js=MC,m=M21);g.click('#ok');a.giro(3);m={**M21,'avvio':{'trigger':'trig_nuovo'}};g.route('**/card.json',lambda q:q.fulfill(json=m));g.reload();g.wait_for_timeout(700);g.click('#ok');a.giro(3);c('23m promemoria nuovo: il pulsante avvisa ancora',g.evaluate('window.__av.map(x=>x[2].trigger_id)')==['trig_nuovo'])
    for s in ['123456789:AAHdqTcvCH1vGWJxfSeofSAs0K5PALDsaw','https://api.telegram.org/bot123456789:AAHdqTcvCH1vGWJxfSeofSAs0K5PALDsaw/getMe','sb_secret_abcdefghijklmnop']:
        a=A();g=a.apri();g.fill('#note',s);g.wait_for_timeout(100);c('23n blocca '+s[:20],g.is_visible('#segreto'))
    # 24 secondo giro: le promesse sono solo cio' che era confermato
    a=A();g=a.apri(m=M20);g.click('#t-decisioni');g.click('#dec-docs-quasi');a.giro(2);x=lett0(a.d);c('24 mai confermata: nessuna promessa',x['scelte']=={} and x['voci_della_sessione']==[])
    g.click('#ok');a.giro(2);g.click('#dec-docs-nostri');a.giro(2);json.dump(M20,open('/tmp/cc.json','w'));json.dump({'data':a.d},open('/tmp/doc.json','w'));x=r('/tmp/cc.json');c('24b superata: resta la scelta confermata',x['esito']=='SUPERATA' and 'Tutti' in x['scelte']['docs']['scelta'],x['scelte']['docs']['scelta'])
    d3={**dati,'voci':[v for v in dati['voci'] if v['id']!=x['voci_della_sessione'][0]]};json.dump(d3,open('/tmp/dati.json','w'));y=r('/tmp/cc.json');json.dump(dati,open('/tmp/dati.json','w'));c('24c voce sparita dalla checklist: resta e si segnala',y['voci_della_sessione']==x['voci_della_sessione'] and any('voce scelta' in z for z in y['avvertenze']))
    # 25 terza rilettura S235
    a=A();g=a.apri(ch=True);g.click('#fine-extra-0-contesta');g.click('#ok2');a.giro(3);x=lett0(a.d,ch);c('25 lavoro in piu contestato: si legge',x['esito']=='VALIDA' and x['chiusura']['scelte']['extra-0']['scelta']=='contesta' and len(x['contestate'])==1,x['contestate'])
    h3=copy.deepcopy(ch);h3['extra'][0]['id']='extra-altro';y=lett0(a.d,h3);c('25a contestazione orfana: resta in vista',len(y['contestate'])==1 and any('extra-0' in z for z in y['avvertenze']),y['avvertenze'])
    g.evaluate("document.querySelector('#voce').value='dopo';document.querySelector('#voce').dispatchEvent(new Event('input'))");a.giro(2);x=lett0(a.d,ch);c('25b voce scritta dopo la chiusura: da riconfermare',x['esito']=='SUPERATA' and 'premi di nuovo' in g.inner_text('#esito'),x['esito'])
    a=A();g=a.apri(m=M20);g.fill('#note','prima');g.click('#ok');a.giro(2);g.fill('#note','dopo');a.giro(2);json.dump(M20,open('/tmp/cc.json','w'));json.dump({'data':a.d},open('/tmp/doc.json','w'));x=r('/tmp/cc.json');c('25c superata: si leggono le note confermate',x['esito']=='SUPERATA' and x['note']=='prima',x['note'])
    a=A();g=a.apri(js=MC+"window.__err='tool_error';",m=M21);g.click('#ok');a.giro(3);t0=a.d['conferma'];g.click('#ok');a.giro(3);c('25d ripremere non cambia ora',a.d['conferma']==t0 and g.evaluate('window.__av.length')==2)
    g.reload();g.wait_for_timeout(700);a.giro(2);c('25e dopo la ricarica il motivo resta',g.is_visible('#riprova') and 'il servizio ha risposto' in g.inner_text('#esito'),g.inner_text('#esito'))
    a=A();m=copy.deepcopy(M21);m['lotti'][0]['stadio']=99;g=a.apri(js=MC,m=m);g.click('#ok');a.giro(6);c('25f sezione rotta dopo un avviso riuscito: resta riuscito',a.d['avviso']['ok'] is True and g.evaluate('window.__av.length')==1 and not g.is_visible('#riprova'),a.d['avviso'])
    LENTO=MC.replace("if(window.__err)","if(window.__lento)await new Promise(f=>window.__via=f);if(window.__err)")+"window.__lento=1;window.__limite=500;"
    a=A();g=a.apri(js=LENTO,m=M21);g.click('#ok');a.giro(5);z='Non so se' in g.inner_text('#esito') and g.is_visible('#riprova');g.evaluate('window.__via()');a.giro(6);c('25g nessuna risposta: incerto, poi arriva',z and 'parte in chat' in g.inner_text('#esito') and a.d['avviso']['ok'] is True,g.inner_text('#esito'))
    a=A();g=a.apri(js=MC.replace("if(window.__err)throw{code:window.__err}","return{isError:true}"),m=M21);g.click('#ok');a.giro(6);c('25h errore nella risposta: non dice avvisato',a.d['avviso']['ok'] is False and g.is_visible('#riprova'))
    def ex(*z): q=subprocess.run(['node','./leggi-conferma.mjs','/tmp/cc.json',*z,'--out=/tmp/usc.json'],capture_output=True,text=True);return q.returncode,q.stdout
    json.dump(M20,open('/tmp/cc.json','w'));open('/tmp/v1','w').close();open('/tmp/v2','w').write('{rotto');open('/tmp/v3','w').write('{"error":"x"}')
    if os.path.exists('/tmp/usc.json'):os.remove('/tmp/usc.json')
    z=[ex(f)[0] for f in ['/tmp/nonce','/tmp/v1','/tmp/v2','/tmp/v3']];c('25i documento non letto: STOP, non assente',z==[2]*4 and not os.path.exists('/tmp/usc.json'),z);q=ex('--assente');x=json.loads(q[1]);c('25l assente dichiarato',q[0]==1 and x['esito']=='ASSENTE' and x['id']==M20['id'])
    a=A();g=a.apri(js=LENTO.replace('__limite=500','__limite=9000'),m=M21);g.click('#ok');a.giro(3);g.fill('#note','cambiata durante');a.giro(1);t0=a.d['conferma'];g.click('#ok');a.giro(3);n0=g.evaluate('window.__av.length');g.evaluate("()=>{window.__lento=0;window.__via()}");a.giro(6);c('25m conferma nuova durante un avviso: parte dopo',a.d['conferma']!=t0 and n0==1 and g.evaluate('window.__av.length')==2 and 'parte in chat' in g.inner_text('#esito'),(n0,g.evaluate('window.__av.length'),g.inner_text('#esito')))
    a=A();g=a.apri(js=LENTO.replace('__limite=500','__limite=9000'),m=M21);g.click('#ok');a.giro(3);d=a.d;k=f"{d['firma']}:{d['conferma']}";d['avviso']={'k':k,'tr':'trig_prova','ts':1,'ok':True};d['ts']+=5;d['tm']['avviso']=d['ts'];a.w(json.dumps(d));a.giro(2);g.evaluate("()=>{window.__lento=0;window.__via()}");a.giro(2);t0=a.d['conferma'];g.fill('#note','dopo');g.click('#ok');a.giro(4);c('25n avvisato da un altro schermo: il pulsante risponde ancora',a.d['conferma']!=t0 and g.evaluate('window.__av.length')==2,g.evaluate('window.__av.length'))
    # 10 spunta dopo la conferma
    a=A();g=a.apri();g.click('#ok');a.giro();g.click('#t-oggi');g.check('#mano-guarda');a.giro();c('10 spunta non annulla',a.d['conferma'] and 'Scelte salvate' in g.inner_text('#esito'));c('10b i passi di Claude non si spuntano',g.locator('.p.on input[disabled]').count()>0);c('go false',a.d['go'] is False)
    n=[0];w=a.w;a.w=lambda t:(n.__setitem__(0,n[0]+1),w(t));a.giro(8);c('a riposo non scrive',n[0]==0)
    # S236: card sigillata, sola lettura
    a=A();g=a.apri();g.fill('#note','scritta prima');g.click('#ok');a.giro(3);fissa=a.t
    g2=a.apri(m={**card,'chiusura':False,'solaLettura':True});a.giro(3);c('26 sigillata: ritrova le note',g2.input_value('#note')=='scritta prima');c('26b sigillata: niente pulsante',not g2.is_visible('#ok') and 'sola lettura' in g2.inner_text('#esito'),g2.inner_text('#esito'))
    n=[0];w=a.w;a.w=lambda t:(n.__setitem__(0,n[0]+1),w(t));g2.locator('#note').press_sequentially('zz');g2.click('#t-decisioni');g2.click('#dec-prima-nt');g2.click('#tutti') if g2.is_visible('#tutti') else None;a.giro(4)
    c('26c sigillata: non cambia e non scrive',n[0]==0 and a.t==fissa and g2.input_value('#note')=='scritta prima');c('26d sigillata: scelta non accesa',g2.locator('#dec-prima-nt').get_attribute('aria-pressed')!='true' and not g2.locator('#dec-prima-nt').is_checked() if g2.locator('#dec-prima-nt').get_attribute('type')=='radio' else g2.locator('#dec-prima-nt').get_attribute('aria-pressed')!='true')
    g3=a.apri(m={**card,'chiusura':False,'solaLettura':True},js="localStorage.clear()");a.giro(3);c('26e sigillata: altro apparecchio vede lo stesso',g3.input_value('#note')=='scritta prima');c('26f nessun errore di pagina',not a.er,a.er[:2]);
    a=A();g=a.apri(m={**card,'solaLettura':True,'chiusura':True});a.giro(2);g.click('#t-chiusura');c('26g chiusa: niente Conferma chiusura',not g.is_visible('#ok2') and not g.is_visible('#ch-passi') and 'sola lettura' in g.inner_text('#esito2'));c('26h chiusa: il tempo non corre','aperta da' not in g.inner_text('#linea'));b.close()
print(sum(ok),'su',len(ok));sys.exit(0 if all(ok) else 1)
