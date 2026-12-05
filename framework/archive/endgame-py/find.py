import json,sys,re
D=sys.argv[1]; pat=sys.argv[2]
L=lambda n: json.load(open(D+'/'+n+'.json',encoding='utf-8'))
T=L('TextMapEN')
t=lambda h: T.get(str(h.get('Hash') if isinstance(h,dict) else h),'?')
mon={m['MonsterID']:m for m in L('MonsterConfig')}
for s in L('StageConfig'):
    if re.match(pat,str(s['StageID'])):
        names=[[t(mon[x]['MonsterName']) if x in mon else x for x in w.values() if isinstance(x,int) and x>0] for w in s['MonsterList']]
        print(s['StageID'],s['StageType'],t(s['StageName']),'Lv',s['Level'],'HLG',s.get('HardLevelGroup'),'EG',s.get('EliteGroup'),names,[(c['BFLIFKBEOPJ'],c['MNDFOPKBHKP']) for c in s['StageConfigData'] if c['BFLIFKBEOPJ']!='_Wave'])
