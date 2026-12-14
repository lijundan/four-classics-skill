"""Build a deterministic, edition-aware index. Python 3.10+, standard library."""
from pathlib import Path
import itertools, re, json
from collections import Counter

ROOT=Path(__file__).resolve().parents[1]
SOURCES=ROOT/'tools/editions'
DATA=ROOT/'docs/data'
TITLES={
 'honglou':('红楼梦','亲疏','从一声称呼，认清贾府的亲戚',3,'林黛玉','王熙凤'),
 'shuihu':('水浒传','义气','换了绰号，还认得故人吗',2,'鲁达','史进'),
 'sanguo':('三国演义','抉择','从两个人的交集，读懂一次选择',50,'关羽','曹操'),
 'xiyou':('西游记','因缘','沿着来路，找回一段旧账',59,'孙悟空','铁扇公主')}
HAN=re.compile(r'[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\U00020000-\U000323af]')
def build():
    catalog={}
    for line in (SOURCES/'names.txt').read_text(encoding='utf8').splitlines():
        key,*tokens=line.split()
        title,theme,tip,start,a,b=TITLES[key]
        book=json.loads((DATA/(key+'.json')).read_text('utf8'))
        chapters=book['chapters']
        labels=[t.split('/') for t in tokens]
        table={word:i for i,n in enumerate(labels) for word in n}
        assert len(table)==sum(map(len,labels))
        matcher=re.compile('|'.join(sorted(table,key=len,reverse=True)))
        links=set()
        counts=Counter()
        stats=Counter()
        seen=set()
        lines=(SOURCES/(key+'.txt')).read_text('utf8').splitlines()
        assert len(lines)==len(chapters)
        units={}
        for ch,line in zip(chapters,lines):
            no=ch['no']
            summary,question=line.split('｜')
            assert summary and question
            events=ch['title'].split()
            assert len(events)==2
            stats.update(units=1,events=len(events),paras=len(ch['paras']))
            units[no]=dict(summary=summary,question=question,events=events,notes=[])
            for para,p in zip(ch['paras'],ch['p'],strict=True):
                stats['han']+=len(HAN.findall(para))
                hits=matcher.findall(p)
                seen.update(hits)
                ids=[table[h] for h in hits]
                counts.update(ids)
                links.update(itertools.combinations(sorted(set(ids)),2))
        for line in (SOURCES/'notes.txt').read_text('utf8').splitlines():
            code,n,name,content=line.split(' ',3)
            if code!=key: continue
            no=int(n)
            quote,plain,why,edge=content.split('｜')
            ps=next(c['p'] for c in chapters if c['no']==no)
            at=next((i for i,p in enumerate(ps) if quote in p),None)
            assert at is not None,(code,no,quote)
            units[no]['notes'].append(dict(who=name,at=at,quote=quote,plain=plain,why=why,edge=edge.split('·')))
            stats['notes']+=1
        stats.update(entities=len(counts),mentions=sum(counts.values()),pairs=len(links))
        thread=json.loads((SOURCES/'threads.json').read_text('utf8'))[key]
        for no,idx,anchor,_,_ in thread[1]:
            assert anchor in next(c['p'][idx] for c in chapters if c['no']==no)
        catalog[key]=dict(thread=thread,title=title,pg=book['pg'],theme=theme,tip=tip,start=start,focus=[a,b],stats=stats,
                          names=[[x for x in group if x in seen] for i,group in enumerate(labels) if counts[i]],units=units)
        print(key,dict(stats))
    print('total',sum((c['stats'] for c in catalog.values()),Counter()))
    (DATA/'catalog.json').write_text(json.dumps(catalog,ensure_ascii=False,separators=(',',':')),encoding='utf8')
if __name__=='__main__':
    build()
