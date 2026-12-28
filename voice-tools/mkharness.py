import re,sys
src=open(sys.argv[1]).read()
scripts=re.findall(r'<script>([\s\S]*?)</script>',src)
main=[s for s in scripts if 'window.__mmOK=1' in s and 'function genQ' in s][0]
end='koreanise();\nP()?home():who();window.__mmOK=1;\n})();'
assert end in main
main=main.replace(end,'globalThis.T={NAMES,TOP,TKEYS,ALL,help,qHTML,check,genQ,ansStr,ansHTML,factStr,sayText,revealStr,toks,POOL,NLEV,mtnSVG,unlocked,cur,blank,example,whyOf,tag};\n})();')
open(sys.argv[2],'w').write(main);print('harness ok',len(main))
