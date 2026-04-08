import { spawn } from "child_process";
import path from "path";

export async function detectBpm(filePath: string): Promise<number | null> {
  const absolutePath = filePath.startsWith("/")
    ? filePath
    : path.join(process.cwd(), "public", filePath);

  // Try aubiotrack first, fall back to ffmpeg-based detection
  try {
    return await detectBpmWithAubio(absolutePath);
  } catch {
    try {
      return await detectBpmWithFfmpeg(absolutePath);
    } catch {
      return null;
    }
  }
}

function detectBpmWithAubio(filePath: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const proc = spawn("aubio", ["tempo", filePath]);
    let stdout = "";
    let stderr = "";

    proc.stdout.on("data", (data: Buffer) => {
      stdout += data.toString();
    });
    proc.stderr.on("data", (data: Buffer) => {
      stderr += data.toString();
    });

    proc.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(`aubio failed: ${stderr}`));
        return;
      }
      // aubio outputs beat timestamps, last line is often empty
      // We need to calculate BPM from beat positions
      const lines = stdout.trim().split("\n").filter(Boolean);
      if (lines.length < 2) {
        reject(new Error("Not enough beats detected"));
        return;
      }

      const beats = lines.map(Number).filter((n) => !isNaN(n));
      if (beats.length < 2) {
        reject(new Error("Not enough valid beats"));
        return;
      }

      // Calculate average interval between beats
      const intervals: number[] = [];
      for (let i = 1; i < beats.length; i++) {
        intervals.push(beats[i] - beats[i - 1]);
      }
      const avgInterval =
        intervals.reduce((a, b) => a + b, 0) / intervals.length;
      const bpm = Math.round((60 / avgInterval) * 10) / 10;

      // Bachata is typically 120-145 BPM
      resolve(bpm);
    });

    proc.on("error", () => {
      reject(new Error("aubio not found"));
    });
  });
}

function detectBpmWithFfmpeg(filePath: string): Promise<number> {
  return new Promise((resolve, reject) => {
    // Use ffprobe to get duration, then a basic energy-based estimation
    const proc = spawn("ffprobe", [
      "-v",
      "quiet",
      "-print_format",
      "json",
      "-show_format",
      filePath,
    ]);
    let stdout = "";

    proc.stdout.on("data", (data: Buffer) => {
      stdout += data.toString();
    });

    proc.on("close", (code) => {
      if (code !== 0) {
        reject(new Error("ffprobe failed"));
        return;
      }
      // Basic fallback - estimate common bachata BPM range
      // A proper implementation would do onset detection
      // For now, return null to indicate BPM needs manual entry
      reject(new Error("FFmpeg-based BPM detection not implemented - use aubio"));
    });

    proc.on("error", () => {
      reject(new Error("ffprobe not found"));
    });
  });
}

export async function generateWaveformPeaks(
  filePath: string,
  numPeaks: number = 800
): Promise<number[]> {
  const absolutePath = filePath.startsWith("/")
    ? filePath
    : path.join(process.cwd(), "public", filePath);

  return new Promise((resolve, reject) => {
    // Use ffmpeg to extract raw PCM samples, then compute peaks
    const proc = spawn("ffmpeg", [
      "-i",
      absolutePath,
      "-ac",
      "1", // mono
      "-ar",
      "8000", // low sample rate for peak computation
      "-f",
      "f32le", // 32-bit float little-endian
      "-", // output to stdout
    ]);

    const chunks: Buffer[] = [];

    proc.stdout.on("data", (data: Buffer) => {
      chunks.push(data);
    });

    proc.on("close", (code) => {
      if (code !== 0) {
        // Return empty peaks on failure
        resolve(new Array(numPeaks).fill(0));
        return;
      }

      const buffer = Buffer.concat(chunks);
      const samples = new Float32Array(
        buffer.buffer,
        buffer.byteOffset,
        Math.floor(buffer.length / 4)
      );

      const samplesPerPeak = Math.floor(samples.length / numPeaks);
      const peaks: number[] = [];

      for (let i = 0; i < numPeaks; i++) {
        let max = 0;
        const start = i * samplesPerPeak;
        const end = Math.min(start + samplesPerPeak, samples.length);
        for (let j = start; j < end; j++) {
          const abs = Math.abs(samples[j]);
          if (abs > max) max = abs;
        }
        peaks.push(Math.round(max * 1000) / 1000);
      }

      resolve(peaks);
    });

    proc.on("error", () => {
      resolve(new Array(numPeaks).fill(0));
    });
  });
}
