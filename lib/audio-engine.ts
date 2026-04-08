export class AudioEngine {
  private context: AudioContext | null = null;
  private decks: Map<string, DeckAudioNode> = new Map();
  private crossfadeValue = 0.5; // 0 = full A, 1 = full B
  private masterGain: GainNode | null = null;

  getContext(): AudioContext {
    if (!this.context) {
      this.context = new AudioContext();
      this.masterGain = this.context.createGain();
      this.masterGain.connect(this.context.destination);
    }
    if (this.context.state === "suspended") {
      this.context.resume();
    }
    return this.context;
  }

  createDeck(deckId: string): DeckAudioNode {
    const ctx = this.getContext();

    const source = { node: null as MediaElementAudioSourceNode | null };
    const volume = ctx.createGain();
    const eqLow = ctx.createBiquadFilter();
    const eqMid = ctx.createBiquadFilter();
    const eqHigh = ctx.createBiquadFilter();
    const crossfadeGain = ctx.createGain();

    // Configure EQ bands
    eqLow.type = "lowshelf";
    eqLow.frequency.value = 320;
    eqLow.gain.value = 0;

    eqMid.type = "peaking";
    eqMid.frequency.value = 1000;
    eqMid.Q.value = 0.5;
    eqMid.gain.value = 0;

    eqHigh.type = "highshelf";
    eqHigh.frequency.value = 3200;
    eqHigh.gain.value = 0;

    // Connect chain: volume -> eqLow -> eqMid -> eqHigh -> crossfadeGain -> master
    volume.connect(eqLow);
    eqLow.connect(eqMid);
    eqMid.connect(eqHigh);
    eqHigh.connect(crossfadeGain);
    crossfadeGain.connect(this.masterGain!);

    const deck: DeckAudioNode = {
      source,
      volume,
      eqLow,
      eqMid,
      eqHigh,
      crossfadeGain,
      audioElement: null,
    };

    this.decks.set(deckId, deck);
    this.updateCrossfade();
    return deck;
  }

  connectAudioElement(deckId: string, audioElement: HTMLAudioElement) {
    const ctx = this.getContext();
    const deck = this.decks.get(deckId);
    if (!deck) return;

    // Disconnect old source if exists
    if (deck.source.node) {
      deck.source.node.disconnect();
    }

    deck.audioElement = audioElement;
    deck.source.node = ctx.createMediaElementSource(audioElement);
    deck.source.node.connect(deck.volume);
  }

  setVolume(deckId: string, value: number) {
    const deck = this.decks.get(deckId);
    if (deck) {
      deck.volume.gain.value = value;
    }
  }

  setEQ(deckId: string, band: "low" | "mid" | "high", dbValue: number) {
    const deck = this.decks.get(deckId);
    if (!deck) return;

    const clamped = Math.max(-12, Math.min(12, dbValue));
    switch (band) {
      case "low":
        deck.eqLow.gain.value = clamped;
        break;
      case "mid":
        deck.eqMid.gain.value = clamped;
        break;
      case "high":
        deck.eqHigh.gain.value = clamped;
        break;
    }
  }

  setCrossfade(value: number) {
    this.crossfadeValue = Math.max(0, Math.min(1, value));
    this.updateCrossfade();
  }

  private updateCrossfade() {
    // Equal-power crossfade
    const deckA = this.decks.get("A");
    const deckB = this.decks.get("B");

    if (deckA) {
      deckA.crossfadeGain.gain.value = Math.cos(
        this.crossfadeValue * Math.PI * 0.5
      );
    }
    if (deckB) {
      deckB.crossfadeGain.gain.value = Math.sin(
        this.crossfadeValue * Math.PI * 0.5
      );
    }
  }

  setMasterVolume(value: number) {
    if (this.masterGain) {
      this.masterGain.gain.value = value;
    }
  }
}

interface DeckAudioNode {
  source: { node: MediaElementAudioSourceNode | null };
  volume: GainNode;
  eqLow: BiquadFilterNode;
  eqMid: BiquadFilterNode;
  eqHigh: BiquadFilterNode;
  crossfadeGain: GainNode;
  audioElement: HTMLAudioElement | null;
}

// Singleton
let engine: AudioEngine | null = null;
export function getAudioEngine(): AudioEngine {
  if (!engine) {
    engine = new AudioEngine();
  }
  return engine;
}
