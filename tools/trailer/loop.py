# python3 loop.py <frames> <out.mp4> <poster.jpg> [width] [crf]     the silent gameplay montage behind the top of the website, cut from the trailer's footage (film.mjs). (shot, first frame, frames at 60 per second)
import os, subprocess, sys, tempfile
CUT = [('st4', 8, 50), ('kick', 20, 56), ('ram_farm', 34, 52), ('st2', 6, 46), ('h900', 14, 64), ('st7', 2, 34), ('peg', 34, 54), ('ram_school', 40, 50), ('st5', 4, 48), ('trojan', 40, 60), ('st3', 10, 46), ('cr5', 30, 52), ('st6', 14, 48), ('cr1', 22, 56)]
HUD = {'kick', 'h900', 'peg', 'trojan', 'cr1'} # these have the score in the corner where the logo goes: move in past it
src, out, poster = sys.argv[1:4]; wide, crf = (sys.argv[4:6] + ['1280', '31'])[:2] if len(sys.argv) > 5 else ('1280', '31'); n = 0; hud = []
with tempfile.TemporaryDirectory() as d:
    for shot, at, long in CUT:
        F = sorted(os.listdir(f'{src}/{shot}')); hud += [f'between(n,{n},{n + long - 1})'] if shot in HUD else []; assert at + long <= len(F), (shot, len(F))
        for f in F[at:at + long]: os.symlink(os.path.abspath(f'{src}/{shot}/{f}'), f'{d}/{n:04d}.jpg'); n += 1
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '60', '-i', f'{d}/%04d.jpg', '-filter_complex', f"[0]split[a][b];[b]crop=iw*.84:ih*.84:iw*.16:ih*.16,scale=1920:1080[c];[a][c]overlay=enable='{'+'.join(hud)}',fps=30,scale={wide}:-2:flags=lanczos,eq=saturation=1.08:contrast=1.04,format=yuv420p", '-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', crf, '-movflags', '+faststart', out], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', out, '-frames:v', '1', '-q:v', '4', poster], check=True)
print(f'{n / 60:.1f} s, {os.path.getsize(out) / 1e6:.1f} MB')
