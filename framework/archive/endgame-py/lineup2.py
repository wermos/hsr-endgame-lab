import json,sys
D=sys.argv[1]; gid=int(sys.argv[2]); minfloor=int(sys.argv[3])
L=lambda n: json.load(open(D+'/'+n+'.json',encoding='utf-8'))
T=L('TextMapEN')
def t(h):
    if isinstance(h,dict): h=h.get('Hash')
    return T.get(str(h),'?%s'%h)
v=lambda x: x.get('Value') if isinstance(x,dict) else x
mon={m['MonsterID']:m for m in L('MonsterConfig')}
tpl={m['MonsterTemplateID']:m for m in L('MonsterTemplateConfig')}
st={s['StageID']:s for s in L('StageConfig')}
eg={e['EliteGroup']:e for e in L('EliteGroup')}
hl={(h['HardLevelGroup'],h['Level']):h for h in L('HardLevelGroup')}
extra=[int(x) for x in sys.argv[4].split(',')] if len(sys.argv)>4 else []
Z=[z for z in L('ChallengeMazeConfig')]+[{'GroupID':gid,'Floor':99,'ID':'tierce','Name':'','MazeBuffID':'','ChallengeCountDown':'','ChallengeTargetID':'','DamageType1':'','DamageType2':'','EventIDList1':extra}]
for z in Z:
    if z['GroupID']!=gid or z.get('Floor',0)<minfloor: continue
    print('==',z['ID'],(t(z['Name']) if z['Name'] else 'STARWARD/TIERCE'),'buff',z['MazeBuffID'],'cycles',z['ChallengeCountDown'],'targets',z['ChallengeTargetID'],'weak1',z['DamageType1'],'weak2',z['DamageType2'])
    for half,evs in ((1,z.get('EventIDList1',[])),(2,z.get('EventIDList2',[]))):
        for e in evs:
            s=st.get(e)
            if not s: print(' half',half,'stage',e,'MISSING'); continue
            g=eg[s['EliteGroup']]; h=hl[(s['HardLevelGroup'],s['Level'])]
            print(' half',half,'stage',e,t(s['StageName']),'Lv',s['Level'],'HLG',s['HardLevelGroup'],'Elite',s['EliteGroup'],'HPx',v(g['HPRatio']),'cfg',[(c['BFLIFKBEOPJ'],c['MNDFOPKBHKP']) for c in s['StageConfigData']])
            for wi,w in enumerate(s['MonsterList']):
                for k,mid in w.items():
                    if not isinstance(mid,int) or mid<=0: continue
                    m=mon.get(mid)
                    if not m: print('   w%d %s %d MISSING'%(wi+1,k,mid)); continue
                    p=tpl.get(m['MonsterTemplateID'])
                    if not p:
                        p=tpl.get(m['MonsterTemplateID'])
                    def stat(n): 
                        try: return v(p[n+'Base'])*v(m[n+'ModifyRatio'])*v(g[n+'Ratio'])*v(h[n+'Ratio'])
                        except Exception as ex: return None
                    res={r['DamageType']:v(r['Value']) for r in m.get('DamageTypeResistance',[])}
                    dr={r['Key'].replace('STAT_',''):v(r['Value']) for r in m.get('DebuffResist',[])}
                    hp=stat('HP'); sp=stat('Speed'); tg=stat('Stance'); atk=stat('Attack'); df=stat('Defence')
                    print('   w%d %s id=%d tpl=%s %s [%s] HP=%s SPD=%s Tough=%s ATK=%s DEF=%s weak=%s res=%s debuffRes=%s effRES=%s+%s tags=%s'%(wi+1,k,mid,m['MonsterTemplateID'],t(m['MonsterName']),p.get('Rank') if p else '?',
                      round(hp) if hp else hp, round(sp,1) if sp else sp, round(tg/3,1) if tg else tg, round(atk,1) if atk else atk, round(df,1) if df else df,
                      m.get('StanceWeakList'),res,dr,v(p.get('StatusResistanceBase')) if p else '?',v(h.get('StatusResistance')),m.get('CustomValueTags')))
