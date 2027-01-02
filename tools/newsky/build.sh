cd /home/claude/hg; . bv/bin/activate

python assemble.py 2>&1 | grep -E "Error|line|TOTAL|lips|top"; node paint.js 2>&1 | grep FAIL; cd ..; node hgsim.js look /tmp/hg5.jpg 2>&1 | grep -E 'FAIL|ERR'
