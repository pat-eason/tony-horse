import sys, os, time, traceback; sys.dont_write_bytecode = True; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import lib; A = {}; SETS = ('yard', 'street', 'school', 'beach', 'track', 'ski', 'factory', 'retex')
for f in SETS:
    if os.path.exists(f'{HERE}/{f}.py'): A.update(__import__(f).ASSETS)
ids = []
for i in (sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else SETS): ids += list(sys.modules[i].ASSETS) if i in SETS else [i]
for i in ids:
    t = time.time(); lib.setup()
    try: A[i]().build(); print(f'   {time.time() - t:.1f}s', flush=True)
    except Exception: print('FAILED', i); traceback.print_exc()
