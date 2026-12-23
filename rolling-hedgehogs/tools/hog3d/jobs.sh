mkdir -p f; i=0
for t in 0 1 2; do n=0; for m in 0 1 2 3; do echo "f/b${t}_$n.rgba 192 $m $t 0 0"; n=$((n+1)); done
 for d in "1 0" "-1 0" "0 1" "0 -1"; do set -- $d; for l in .19 .38 .57 .75; do echo "f/b${t}_$n.rgba 192 1 $t $(echo "$1*$l"|bc -l) $(echo "$2*$l"|bc -l)"; n=$((n+1)); done; done; done
n=0; for m in 0 1 2; do for w in -.3 -.15 0 .15 .3; do echo "f/m$n.rgba 320 $m 0 .1 0 1 $w"; n=$((n+1)); done; done
