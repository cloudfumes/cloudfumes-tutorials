"""Find stretches where the video shows no content (only the background). Usage: python3 check_empty.py video.mp4"""
import subprocess, sys, numpy as np
src=sys.argv[1]; W,H=192,108
p=subprocess.run(["ffmpeg","-v","error","-i",src,"-vf","fps=4,scale=192:108,format=gray","-f","rawvideo","-"],capture_output=True).stdout
a=np.frombuffer(p,np.uint8).reshape(-1,H,W).copy(); a[:, 95:, :40]=0  # ignore logo corner
bright=(a>120).mean(axis=(1,2))
run=None; out=[]
for i,b in enumerate(bright):
    e=b<0.0015
    if e and run is None: run=i
    if not e and run is not None:
        if i-run>=3: out.append((run/4,(i-run)/4))
        run=None
for s,d in out: print(f"{int(s//60)}:{s%60:05.2f} empty for {d:.2f}s")
