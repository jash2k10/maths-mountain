# Pull the game code out of index.html so the voice tools can run it in Node.
import re,sys
src=open(sys.argv[1]).read()
main=[s for s in re.findall(r'<script>([\s\S]*?)</script>',src) if 'window.__mmOK=1' in s and 'function genQ' in s][0]
i=main.index('koreanise();\n')
main=main[:i]+'globalThis.T={NAMES,TOP,TKEYS,ALL,help,qHTML,check,genQ,ansStr,ansHTML,factStr,sayText,revealStr,toks,POOL,NLEV,mtnSVG,unlocked,cur,blank,example,whyOf,tag,koLines,KST,KW,STK,KFOOD,KSENT,splitJ,joinJ,clash,KL,PRAISE_K,RUN_K,KEND};\n})();'
open(sys.argv[2],'w').write(main);print('harness ok',len(main))
