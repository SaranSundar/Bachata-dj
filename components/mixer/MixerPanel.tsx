"use client";

import { useState } from "react";
import Crossfader from "./Crossfader";

export default function MixerPanel() {
  const [crossfade, setCrossfade] = useState(0.5);

  return (
    <div className="py-2 bg-surface/80 border-t border-b border-border backdrop-blur-sm">
      <Crossfader value={crossfade} onChange={setCrossfade} />
    </div>
  );
}
