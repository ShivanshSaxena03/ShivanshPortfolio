'use client';

import { useEffect, useRef } from 'react';
import { createWorldRenderer, drawProjectArt } from '../lib/voxel';

export function VoxelWorld({ mode, entry, preview }) {
  const canvas = useRef(null);
  const state = useRef({ mode, entry, preview });
  const renderer = useRef(null);
  useEffect(() => {
    renderer.current = createWorldRenderer(canvas.current, () => state.current);
    return () => renderer.current?.destroy();
  }, []);
  useEffect(() => {
    state.current = { mode, entry, preview };
    renderer.current?.refresh();
  }, [mode, entry, preview]);
  return <div id="world-shell" aria-hidden="true"><canvas ref={canvas} id="voxel-world"/><div className="world-vignette"/></div>;
}

export function ProjectArt({ type, index, category }) {
  const canvas = useRef(null);
  useEffect(() => { drawProjectArt(canvas.current, type, index); }, [type, index]);
  return <div className="project-art"><canvas ref={canvas} aria-hidden="true"/><span className="project-label">{category}</span></div>;
}
