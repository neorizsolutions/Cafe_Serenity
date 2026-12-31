import { useRef, useState } from 'react';

// Keep the single, complete dish visible until Next Image finishes decoding every layer.
export default function useSceneReady(expected: number) {
  const loaded = useRef(new Set<string>());
  const [ready, setReady] = useState(false);
  function onLoad(event: React.SyntheticEvent<HTMLImageElement>) {
    // The fallback URL stays stable across srcset changes and duplicate pieces.
    loaded.current.add(event.currentTarget.src);
    if (loaded.current.size >= expected) setReady(true);
  }
  return { ready, onLoad };
}
