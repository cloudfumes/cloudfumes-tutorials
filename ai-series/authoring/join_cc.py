"""Join the crash-course chapter renders into one video.
Usage: python3 join_cc.py <dir with lcc-chNN.mp4/.srt> <out dir>
Writes langchain-crash-course.mp4, .srt and chapters.txt (YouTube chapter list, one line per course chapter)."""
import json, os, re, subprocess, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
src, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
N = [f"{i:02d}" for i in range(15)]


def dur(p):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)],
                       capture_output=True, text=True, check=True)
    return float(r.stdout.strip())


def ts(t):
    ms = round(t * 1000)
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


def parse(t):
    h, m, s = t.replace(",", ".").split(":")
    return int(h) * 3600 + int(m) * 60 + float(s)


def yt(t):
    t = int(t)
    return f"{t // 3600}:{t // 60 % 60:02d}:{t % 60:02d}" if t >= 3600 else f"{t // 60}:{t % 60:02d}"


offset, cues, chapters, lst = 0.0, [], [], []
for n in N:
    mp4 = src / f"lcc-ch{n}.mp4"
    title = json.load(open(ROOT / f"ai-series/course/cc{n}/episode.json"))["chapters"][0]["label"]
    chapters.append((offset, title if n == "00" else f"{int(n)}. {title}"))
    lst.append(f"file '{mp4.resolve()}'")
    srt = src / f"lcc-ch{n}.srt"
    if srt.exists():
        for block in re.split(r"\n\s*\n", srt.read_text().strip()):
            lines = block.splitlines()
            m = re.match(r"(\S+) --> (\S+)", lines[1]) if len(lines) > 2 else None
            if m:
                cues.append((parse(m[1]) + offset, parse(m[2]) + offset, "\n".join(lines[2:])))
    offset += dur(mp4)

(out / "list.txt").write_text("\n".join(lst) + "\n")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(out / "list.txt"),
                "-c", "copy", "-movflags", "+faststart", str(out / "langchain-crash-course.mp4")], check=True)
(out / "langchain-crash-course.srt").write_text(
    "\n".join(f"{i}\n{ts(a)} --> {ts(b)}\n{t}\n" for i, (a, b, t) in enumerate(cues, 1)))
(out / "chapters.txt").write_text("\n".join(f"{yt(t)} {name}" for t, name in chapters) + "\n")
print(f"joined {len(N)} chapters, {offset / 60:.1f} minutes")
print((out / "chapters.txt").read_text())
