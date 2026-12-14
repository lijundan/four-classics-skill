"""Split the four specified digitizations; keep the source text beside the reading form."""
import hashlib, re, json, sys
from pathlib import Path
from opencc import OpenCC
convert=OpenCC('t2s').convert
root=Path(__file__).resolve().parents[1]
def parse(folder,save):
 for b,(code,id,n) in enumerate([('honglou',24264,120),('shuihu',23863,71),('sanguo',23950,120),('xiyou',23962,100)]):
    raw=(folder/f'book{id}.txt').read_bytes()
    text=raw.decode('utf-8-sig').replace('\r','').split('*** END OF')[0].split('End of Project Gutenberg')[0]
    pieces=re.split(r'(?m)^[ \t　]*(?:第[零一二三四五六七八九十○〇]+回|楔子)(?=[\s：])',text)[1:]
    if code=='honglou' and len(pieces)==121:
        assert pieces[44].strip().splitlines()[0]==pieces[45].strip().splitlines()[0]
        pieces.pop(44)
    assert len(pieces)==n,(code,len(pieces))
    chapters=[]
    for i,s in enumerate(pieces):
        lines=[l for l in s.split('\n') if l.strip() and not re.fullmatch('[- ]+',l)]
        heading=lines.pop(0).strip().lstrip('：')
        if code=='honglou' and i+1 in (31,33,104,112):
            a,b2,c=re.split(r'\s+',heading,maxsplit=2)
            heading=a+'　'+b2
            lines[0]=c+lines[0].lstrip()
        if code=='honglou' and i+1 in (62,102):
            heading=heading.replace('屆@','　').replace('襟腹@','　')
        if code=='xiyou' and i+1==47:
            assert lines[0].strip()=='木垂慈救小童'
            heading+='　'+lines.pop(0).strip()
        pars=[]; para=''
        for l in lines:
            if para and (l[0].isspace() or len(para)>550 and para[-1] in '。！？．」”'):
                pars.append(para)
                para=''
            para+=l.strip()
        if para:pars.append(para)
        ch={'no':i+(b!=1),'heading':heading,'paras':pars}
        chapters.append(ch)
    plain=convert('\n'.join(ch['heading']+'\n'+'\n'.join(ch['paras']) for ch in chapters)).split('\n')
    offset=0
    for ch in chapters:
        ch['title']=re.sub(r'[　\s，]+',' ',plain[offset]).strip()
        offset+=1
        ch['p']=plain[offset:offset+len(ch['paras'])]
        offset+=len(ch['paras'])
    print(code,len(chapters),sum(len(c['p']) for c in chapters),min(len(''.join(c['p'])) for c in chapters),[c['title'] for c in chapters if not 13<=len(c['title'])<=21])
    save.mkdir(exist_ok=True,parents=True)
    (save/(code+'.json')).write_text(json.dumps(dict(pg=id,sha256=hashlib.sha256(raw).hexdigest(),chapters=chapters),ensure_ascii=False,separators=(',',':')))
    print('titles', ' / '.join(c['title'] for c in chapters[:4]))
if __name__=='__main__':parse(Path(sys.argv[1]),root/'docs/data')
