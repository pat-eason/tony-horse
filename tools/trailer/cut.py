# The edit. python3 cut.py <work> picture [name ...]   ·   <blender's python> cut.py <work> sound   ·   python3 cut.py <work> join <out.mp4>
# Everything is counted in frames at 60 a second. From the first power chord on, cuts sit on the bars of "Superstallion" (176 BPM, a bar is 81.8 frames).
import sys, os, json, glob, subprocess as sp
WORK, CMD, REST = sys.argv[1], sys.argv[2], sys.argv[3:]; ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); BAR = 60 * 240 / 176
E = []; pos = 0
def s(name, n, clip=None, at=0, speed=1.0, card=None, cat=0, fx='', sfx=1.0, cg=0):
    global pos; n = int(round(n)); E.append(dict(name=name, t=pos, n=n, clip=clip, at=at, speed=speed, card=card, cat=cat, fx=fx, sfx=sfx, cg=cg)); pos += n
FIT = dict(f_stages=(.6, 30, 560), f_board=(.66, 330, 480), f_create=(.62, -40, 400), f_physics=(.48, 985, 0), f_online=(.7, 271, 157))  # smaller and out of the way: size, x, y
def bars(t0, rows):  # rows end on bar numbers, so rounding never drifts
    for r in rows: end = t0 + r.pop('to') * BAR; nm = r.pop('name'); s(nm, end - pos, **r)
# ---- act one: the serious part. Letterboxed, slow, sad piano
s('presents', 132, card='presents'); s('wide', 240, 'wide', at=8, cg=15, fx='in out'); s('hoof', 198, 'hoof', cg=30, fx='in'); s('eye', 180, 'eye', cg=15, speed=.95); s('drop', 270, 'drop', cg=15, speed=.99); s('face', 246, 'face', cg=15, speed=.72, fx='outlong'); s('black', 176); s('flip', 190, 'flip', at=6, cg=30, speed=.8, card='notactual', fx='in'); T0 = pos
# ---- act two: the other part
bars(T0, [dict(name='kick', to=1, clip='kick', at=13, card='actual', fx='flash close'), dict(name='gr1', to=2, clip='gr1', at=4, card='actual', cat=82), dict(name='board', to=3.5, clip='board', at=4, card='f_board', cat=-122, fx='punch'), dict(name='board2', to=4.5, clip='board2', at=8, card='f_board', cat=1),
 dict(name='st1', to=5, clip='st1', at=0, card='f_stages', cat=-15, fx='punch'), dict(name='st2', to=5.5, clip='st2', at=10, card='f_stages', cat=26, fx='punch'), dict(name='st3', to=6, clip='st3', at=12, card='f_stages', cat=67, fx='punch'), dict(name='st4', to=6.5, clip='st4', at=16, fx='punch'), dict(name='st5', to=7, clip='st5', at=2, fx='punch'), dict(name='st6', to=7.5, clip='st6', at=16, fx='punch'), dict(name='st7', to=8, clip='st7', at=8, fx='punch'), dict(name='st8', to=8.5, clip='st8', at=0, fx='punch'),
 dict(name='phy', to=9.25, clip='cr2', at=0, card='f_physics', sfx=1.4), dict(name='crh', to=9.75, clip='crh', at=58, sfx=1.4), dict(name='cr1', to=10.5, clip='cr1', at=30, sfx=1.4), dict(name='fp3', to=11.25, clip='fp3', at=8, sfx=1.4), dict(name='fp0', to=11.625, clip='fp0', at=48, sfx=1.4), dict(name='cr6', to=12, clip='cr6', at=14, sfx=1.4),
 dict(name='split', to=13.75, clip='split', at=0, speed=.96, card='f_online', cat=-20, fx='punch', sfx=.6), dict(name='make', to=15.25, clip='make', at=12, card='f_create', cat=-6, fx='punch'), dict(name='juke', to=17.5, clip='juke', at=0, speed=.95, card='f_songs', cat=-4, fx='punch')]); T1 = pos
s('pony', 160, 'pony', at=2, speed=.5, card='f_ponies', cat=-92); T2 = pos
# ---- act three: the press
bars(T2, [dict(name='ram', to=1, clip='ram_school', at=10, fx='blink', sfx=1.5), dict(name='h900', to=2.25, clip='h900', at=6, fx='punch'), dict(name='ramf', to=3, clip='ram_farm', at=22, sfx=.6), dict(name='r1', to=4, card='r1', fx='punch'), dict(name='r2', to=5, card='r2', fx='punch'), dict(name='mct', to=5.5, clip='mctrot', at=12), dict(name='r3', to=6.5, card='r3', fx='punch'), dict(name='r4', to=7.75, card='r4', fx='punch'), dict(name='peg', to=8.25, clip='peg', at=14),
 dict(name='r5', to=9.5, card='r5', fx='punch'), dict(name='r6', to=10.75, card='r6', fx='punch'), dict(name='r7', to=11.5, card='r7', fx='punch')]); T3 = pos
s('r8', 138, card='r8'); T4 = pos
# ---- act four: everything at once. "Landing on my face in slow-mo!" is sung 1.8 bars in
bars(T4, [dict(name='tro', to=.75, clip='trojan', at=14, fx='flash punch'), dict(name='h9b', to=1.25, clip='h900b', at=20, fx='punch'), dict(name='mc2', to=1.75, clip='mctrot', at=62, fx='punch'), dict(name='slow', to=3.75, clip='fp4', at=6, speed=.5, sfx=1.3), dict(name='st4b', to=4.25, clip='st3', at=24, fx='punch'), dict(name='b2', to=4.75, clip='cr7', at=0, fx='punch', sfx=1.3), dict(name='alien', to=7.5, clip='alien', at=0, speed=1.0)]); T5 = pos
s('rating', 146, card='rating'); T6 = pos
s('end', 696, card='end'); END = pos
def ff(*a): r = sp.run(['ffmpeg', '-v', 'error', '-y', *map(str, a)], capture_output=True, text=True); (r.returncode or r.stderr) and print('ffmpeg:', r.stderr[:500]); return r.returncode
if CMD == 'list': [print(f"{e['t']/60:7.2f}  {e['n']:4d}  {e['name']}") for e in E]; print('total', END / 60)
if CMD == 'picture':
    os.makedirs(WORK + '/seg', exist_ok=True); from concurrent.futures import ThreadPoolExecutor
    def one(e):
        n, out, inp, f = e['n'], f"{WORK}/seg/{e['name']}.mp4", [], ''
        if e['cg']:
            d = sorted(glob.glob(f"{WORK}/cg/{e['clip']}/*.png")); d = [q for q in d if os.path.basename(q)[:-4].isdigit()]; k = 2 if e['cg'] == 15 else 1; have = len(d)
            if not have: inp += ['-f', 'lavfi', '-i', 'color=0x331a10:s=1920x1080:r=60']; f = '[0]null'
            else: inp += ['-framerate', e['cg'] * e['speed'], '-pattern_type', 'glob', '-i', f"{WORK}/cg/{e['clip']}/*.png"]; f = f"[0]trim=start_frame={e['at']},setpts=PTS-STARTPTS,format=yuv444p,scale=1920:816:flags=lanczos," + ('minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,' if k == 2 else '') + 'noise=alls=5:allf=t,fps=60,tpad=stop=200:stop_mode=clone,pad=1920:1080:0:132:black'
        elif e['clip']:
            if not os.path.exists(f"{WORK}/full/{e['clip']}/{e['at']:04d}.jpg"): inp += ['-f', 'lavfi', '-i', 'color=0x203040:s=1920x1080:r=60']; f = '[0]null'
            else: inp += ['-framerate', 60 * e['speed'], '-start_number', e['at'], '-i', f"{WORK}/full/{e['clip']}/%04d.jpg"]; f = '[0]scale=in_range=full:out_range=tv,format=yuv444p,' + ('minterpolate=fps=60:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1' if e['speed'] < .8 else 'fps=60') + ',tpad=stop=60:stop_mode=clone,eq=saturation=1.08:contrast=1.03'
        else: inp += ['-f', 'lavfi', '-i', f"color={'0x20242f' if e['name'] == 'end' else 'black'}:s=1920x1080:r=60"]; f = '[0]null'
        i = 1
        if e['name'] == 'end' and glob.glob(WORK + '/case/f/*.png'): inp += ['-framerate', 30, '-i', WORK + '/case/f/%04d.png']; f += f"[bg];[{i}]fps=60,tpad=stop=300:stop_mode=clone[cs];[bg][cs]overlay=-75:0:format=rgb"; i += 1
        z = "zoompan=z='1+{0}*exp(-on/{1})':d=1:x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':s=1920x1080:fps=60"
        if 'punch' in e['fx'] and e['clip']: f += ',' + z.format(.07, 4.5)
        if 'close' in e['fx']: f += ",zoompan=z='1+.5*(1-(3*pow(clip((on-24)/17,0,1),2)-2*pow(clip((on-24)/17,0,1),3)))':d=1:x='iw/2-iw/zoom/2':y='ih*.47-ih/zoom*.47':s=1920x1080:fps=60"
        if e['card']:
            c0 = e['cat']; dl = max(0, -c0); inp += ['-framerate', 60, '-start_number', max(0, c0), '-i', f"{WORK}/cards/{e['card']}/%04d.png"]; end = e['name'] == 'end' or not e['clip']; k_, x_, y_ = FIT.get(e['card'], (1, 0, 0)); f += f"[a];[{i}]format=rgba,setpts=PTS+{dl}/60/TB" + (f',scale=iw*{k_}:-1:flags=lanczos' if k_ != 1 else '') + (',tpad=stop=300:stop_mode=clone' if end else '') + f"[c];[a][c]overlay={x_}:{y_}:eof_action={'repeat' if end else 'pass'}:format=rgb"; i += 1
            if e['card'][0] == 'r' and e['name'] != 'r8': f += ',' + z.format(.05, 5)
        if 'flash' in e['fx']: f += ',fade=in:0:7:color=white'
        if 'blink' in e['fx']: f += ',fade=in:0:3:color=white'
        w = e['fx'].split()
        if 'in' in w: f += ',fade=in:0:16'
        if 'out' in w: f += f',fade=out:{n-14}:14'
        if 'outlong' in w: f += f',fade=out:{n-34}:32'
        if e['name'] == 'end': f += f',fade=in:0:5:color=white,fade=out:{n-26}:24'
        ff(*inp, '-filter_complex', f + ',format=yuv420p[v]', '-map', '[v]', '-frames:v', n, '-r', 60, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', 11, '-threads', 3, '-video_track_timescale', 60000, out)
        k = sp.run(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', out], capture_output=True, text=True).stdout.strip(' ,\n'); k == str(n) or print(e['name'], 'has', k, 'frames, wants', n)
    with ThreadPoolExecutor(3) as ex: list(ex.map(one, [e for e in E if not REST or e['name'] in REST]))
if CMD == 'join':
    open(WORK + '/seg/list.txt', 'w').write(''.join(f"file '{e['name']}.mp4'\n" for e in E)); crf = REST[1] if len(REST) > 1 else 19
    ff('-f', 'concat', '-safe', 0, '-i', WORK + '/seg/list.txt', '-i', WORK + '/mix.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'slow' if len(REST) < 3 else REST[2], '-crf', crf, '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', '-shortest', REST[0])
if CMD == 'sound': exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mix.py')).read())
