"""Pose-aware second pass across knit, capes, and residual hanbok. Review only."""
import sys,json
from pathlib import Path
import numpy as np
import armpit_all_top_audit as audit
import armpit_stage2 as a
import armpit_stage2_refine as opt
def main(src,wfile,out):
    z=np.load(src);w=dict(np.load(wfile));report={};result={}
    for k in ['ChBody','ArmDown','Cape','MintCape','Jeogori','Jeog','Shearling','Jeor']:
        if k in ('ChBody','ArmDown','Cape','MintCape'):
            m={q[len(k)+1:]:z[q] for q in z.files if q.startswith(k+'_')}
            a.M[k]=(m['p'],m['i'],m['w'])
        else:
            p,f,w0=a.M[k];m=dict(p=p,i=f,w=w[k]);a.M[k]=(p,f,w[k])
        old=a.metric(k,m['w'])
        tags=None
        if k in ('ChBody','ArmDown'):
            marker=m['n'][:,3].astype(int)
            tags=np.where(m['p'][:,1]<.95,np.sign(marker)*(1+(abs(marker)>64)),0)
        first=m['w']
        if k in ('Cape','MintCape'):
            sw=a.smooth([k],25,hem=True,wide=True)[k]
            sm=a.metric(k,sw)
            if opt.score(sm)<opt.score(old):first=sw
        cand=opt.refine([k],{k:first},iterations=45,peak_bias=2.,weld_tags=tags)[k]
        options=[(old,m['w'],'old'),(a.metric(k,first),first,'smooth')]
        for t in (.5,.75,1.):
            b=a.pack(a.dense(first)*(1-t)+a.dense(cand)*t)
            options.append((a.metric(k,b),b,str(t)))
        best=min((v for v in options if opt.score(v[0])[1]<=opt.score(old)[1]*1.06),key=lambda v:opt.score(v[0]))
        report[k]={'before':audit.smry(old),'after':audit.smry(best[0]),'choice':best[2]}
        print(k,report[k],flush=True);m['w']=best[1];result[k]=m
        np.savez(out+'.npz',**{k+'_'+f:v for k,m in result.items() for f,v in m.items()});Path(out+'.json').write_text(json.dumps(report,indent=2))
if __name__=='__main__':main(*sys.argv[1:4])
