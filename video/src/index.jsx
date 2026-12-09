import { registerRoot, Composition } from "remotion";
import "@fontsource/schibsted-grotesk/400.css";
import "@fontsource/schibsted-grotesk/600.css";
import "@fontsource/schibsted-grotesk/800.css";
import "@fontsource/caveat/700.css";
import { Tutorial, FPS } from "./Tutorial.jsx";
import { Sampler, SAMPLER_FRAMES } from "./StyleSampler.jsx";
import { Short } from "./Vertical.jsx";

const Root = () => (
  <>
  <Composition id="Short" component={Short} fps={FPS} width={1080} height={1920} durationInFrames={300} defaultProps={{ total: 300, chapters: [], shots: [] }} calculateMetadata={({ props }) => ({ durationInFrames: Math.max(30, props.total) })} />
  <Composition id="Sampler" component={Sampler} fps={FPS} width={1920} height={1080} durationInFrames={SAMPLER_FRAMES} />
  <Composition
    id="Tutorial"
    component={Tutorial}
    fps={FPS}
    width={1920}
    height={1080}
    durationInFrames={300}
    defaultProps={{ total: 300, chapters: [], shots: [] }}
    calculateMetadata={({ props }) => ({ durationInFrames: Math.max(30, props.total) })}
  />
  </>
);
registerRoot(Root);
