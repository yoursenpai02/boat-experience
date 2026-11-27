/**
 * Bounded, direction-aware progressive image sequence manager.
 * Guarantees Frame 0 + sparse evenly distributed keyframes remain cached so
 * arbitrary scroll jumps always have a crisp nearest loaded frame fallback,
 * while evicting distant cached bitmaps/elements to constrain memory.
 */
export class FrameSequenceEngine {
  private readonly urls: string[];
  private readonly maxCacheSize: number;
  private readonly keyframeIndices = new Set<number>();
  private readonly cache = new Map<number, HTMLImageElement>();
  private readonly inFlight = new Map<number, Promise<HTMLImageElement | null>>();
  private readonly pinnedFrames = new Set<number>();
  private readonly maxConcurrent: number;
  private activeRequests = 0;
  private queue: Array<{ index: number; priority: number }> = [];
  private disposed = false;
  private isPaused = false;
  private onFrameLoadedCallback?: (index: number) => void;

  constructor(
    urls: string[],
    options: {
      maxCacheSize?: number;
      maxConcurrent?: number;
      keyframeCount?: number;
      onFrameLoaded?: (index: number) => void;
    } = {}
  ) {
    this.urls = urls;
    this.maxCacheSize = Math.max(24, options.maxCacheSize ?? 150);
    this.maxConcurrent = Math.max(2, options.maxConcurrent ?? 6);
    this.onFrameLoadedCallback = options.onFrameLoaded;

    if (urls.length > 0) {
      this.keyframeIndices.add(0);
      this.keyframeIndices.add(urls.length - 1);
      const kfCount = Math.min(options.keyframeCount ?? 20, urls.length);
      for (let k = 1; k < kfCount; k++) {
        const idx = Math.round((k / kfCount) * (urls.length - 1));
        this.keyframeIndices.add(idx);
      }
      this.keyframeIndices.forEach((idx) => this.pinnedFrames.add(idx));
    }
  }

  get frameCount(): number {
    return this.urls.length;
  }

  setPaused(paused: boolean) {
    this.isPaused = paused;
    if (!paused) {
      this.drainQueue();
    }
  }

  /**
   * Synchronously load or return Frame 0 (or any explicit critical frame) as a Promise.
   */
  preloadCritical(indices: number[] = [0]): Promise<void> {
    return Promise.all(indices.map((i) => this.fetchFrame(i))).then(() => undefined);
  }

  /**
   * Preloads evenly distributed keyframes cleanly in the background after initial paint.
   */
  warmKeyframes() {
    if (this.disposed) return;
    Array.from(this.keyframeIndices).forEach((idx, i) => {
      if (!this.cache.has(idx)) {
        this.enqueue(idx, 100 + i);
      }
    });
    this.drainQueue();
  }

  /**
   * Returns exact cached image if loaded, otherwise nearest loaded frame fallback.
   */
  getDrawableFrame(targetIndex: number): { image: HTMLImageElement; exact: boolean; index: number } | null {
    const clamped = Math.max(0, Math.min(this.urls.length - 1, Math.round(targetIndex)));
    const exact = this.cache.get(clamped);
    if (exact && exact.complete && exact.naturalWidth > 0) {
      // Touch LRU position
      this.cache.delete(clamped);
      this.cache.set(clamped, exact);
      return { image: exact, exact: true, index: clamped };
    }

    let bestIndex = -1;
    let bestDist = Infinity;
    for (const [idx, img] of this.cache.entries()) {
      if (img.complete && img.naturalWidth > 0) {
        const d = Math.abs(idx - clamped);
        if (d < bestDist) {
          bestDist = d;
          bestIndex = idx;
          if (d <= 1) break;
        }
      }
    }

    if (bestIndex !== -1) {
      const img = this.cache.get(bestIndex)!;
      return { image: img, exact: bestIndex === clamped, index: bestIndex };
    }
    return null;
  }

  /**
   * Enqueues target frame + lookahead window biased in current scroll direction.
   */
  requestWindow(targetIndex: number, direction: 1 | -1, step = 1) {
    if (this.disposed || this.urls.length === 0) return;
    const clamped = Math.max(0, Math.min(this.urls.length - 1, Math.round(targetIndex)));

    // Immediate current + tight trailing + directional lookahead
    const windowOffsets: Array<{ offset: number; prio: number }> = [{ offset: 0, prio: 0 }];
    for (let i = 1; i <= 24; i++) {
      windowOffsets.push({ offset: i * step * direction, prio: i });
    }
    for (let i = 1; i <= 6; i++) {
      windowOffsets.push({ offset: -i * step * direction, prio: 28 + i });
    }

    for (const item of windowOffsets) {
      const idx = clamped + item.offset;
      if (idx >= 0 && idx < this.urls.length && !this.cache.has(idx) && !this.inFlight.has(idx)) {
        this.enqueue(idx, item.prio);
      }
    }

    this.evictFarFrames(clamped);
    this.drainQueue();
  }

  private enqueue(index: number, priority: number) {
    const existing = this.queue.find((q) => q.index === index);
    if (existing) {
      existing.priority = Math.min(existing.priority, priority);
      return;
    }
    this.queue.push({ index, priority });
    if (this.queue.length > 90) {
      this.queue.sort((a, b) => a.priority - b.priority);
      this.queue.length = 72;
    }
  }

  private drainQueue() {
    if (this.disposed || this.isPaused) return;
    while (this.activeRequests < this.maxConcurrent && this.queue.length > 0) {
      this.queue.sort((a, b) => a.priority - b.priority);
      const next = this.queue.shift();
      if (!next) break;
      if (this.cache.has(next.index) || this.inFlight.has(next.index)) continue;
      void this.fetchFrame(next.index);
    }
  }

  private fetchFrame(index: number): Promise<HTMLImageElement | null> {
    if (this.disposed || index < 0 || index >= this.urls.length) return Promise.resolve(null);
    const cached = this.cache.get(index);
    if (cached && cached.complete && cached.naturalWidth > 0) return Promise.resolve(cached);

    const pending = this.inFlight.get(index);
    if (pending) return pending;

    this.activeRequests += 1;
    const promise = new Promise<HTMLImageElement | null>((resolve) => {
      const img = new Image();
      img.decoding = 'async';

      const finalize = (ok: boolean) => {
        this.activeRequests = Math.max(0, this.activeRequests - 1);
        this.inFlight.delete(index);

        if (ok && !this.disposed && img.naturalWidth > 0) {
          this.cache.set(index, img);
          this.onFrameLoadedCallback?.(index);
          resolve(img);
        } else {
          resolve(null);
        }
        this.drainQueue();
      };

      img.onload = () => {
        if (typeof img.decode === 'function') {
          img.decode().catch(() => {}).finally(() => finalize(true));
        } else {
          finalize(true);
        }
      };
      img.onerror = () => finalize(false);
      img.src = this.urls[index];
      if (img.complete && img.naturalWidth > 0) {
        finalize(true);
      }
    });

    this.inFlight.set(index, promise);
    return promise;
  }

  private evictFarFrames(anchorIndex: number) {
    if (this.cache.size <= this.maxCacheSize) return;
    const evictCandidates: Array<{ index: number; dist: number }> = [];
    for (const idx of this.cache.keys()) {
      if (!this.pinnedFrames.has(idx)) {
        evictCandidates.push({ index: idx, dist: Math.abs(idx - anchorIndex) });
      }
    }
    evictCandidates.sort((a, b) => b.dist - a.dist);
    const surplus = this.cache.size - this.maxCacheSize;
    for (let i = 0; i < surplus && i < evictCandidates.length; i++) {
      const victimIdx = evictCandidates[i].index;
      const victim = this.cache.get(victimIdx);
      if (victim) {
        victim.src = '';
      }
      this.cache.delete(victimIdx);
    }
  }

  dispose() {
    this.disposed = true;
    this.queue = [];
    for (const img of this.cache.values()) {
      img.src = '';
    }
    this.cache.clear();
    this.inFlight.clear();
  }
}
