// node sampler.mjs [stills]  -> out/style-sampler.mp4 (or stills of each segment's busiest frame)
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, "out"); fs.mkdirSync(OUT, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.join(HERE, "src", "index.jsx"), publicDir: path.join(HERE, "assets") });
const browserExecutable = process.env.CHROME_PATH || null;
const composition = await selectComposition({ serveUrl, id: "Sampler", inputProps: {}, browserExecutable });
if (process.argv[2] === "stills") {
  for (let i = 0; i < 8; i++) {
    const fr = 75 + i * 135 + 70;
    await renderStill({ composition, serveUrl, frame: fr, output: path.join(OUT, `sampler-${i}.jpg`), imageFormat: "jpeg", jpegQuality: 85, browserExecutable });
  }
  console.log("stills done");
} else {
  await renderMedia({ composition, serveUrl, codec: "h264", crf: 20, outputLocation: path.join(OUT, "style-sampler.mp4"), inputProps: {}, browserExecutable });
  console.log("video done");
}
