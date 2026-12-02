import type { RiveFile } from '@rive-app/canvas';

let runtime: Promise<typeof import('@rive-app/canvas')> | undefined;
const files = new Map<string, { promise: Promise<RiveFile>; references: number }>();

export function getRiveRuntime() {
  return runtime ??= Promise.all([
    import('@rive-app/canvas'),
    import('@rive-app/canvas/rive.wasm?url'),
  ]).then(([rive, wasm]) => {
    rive.RuntimeLoader.setWasmUrl(wasm.default);
    return rive;
  });
}

/** Repeated cards share one download and one decoded Rive file. */
export async function acquireRiveFile(src: string) {
  const rive = await getRiveRuntime();
  let entry = files.get(src);
  if (!entry) {
    const promise = fetch(src).then(async response => {
      if (!response.ok) throw new Error(`Unable to load Rive asset: ${src}`);
      const file = new rive.RiveFile({ buffer: await response.arrayBuffer() });
      try { await file.init(); return file; }
      catch (error) { file.cleanup(); throw error; }
    });
    entry = { promise, references: 0 };
    files.set(src, entry);
  }
  const retained = entry;
  retained.references++;
  let released = false;
  const release = () => {
    if (released) return;
    released = true;
    if (--retained.references === 0) {
      if (files.get(src) === retained) files.delete(src);
      retained.promise.then(file => file.cleanup()).catch(() => {});
    }
  };
  try { return { file: await retained.promise, release }; }
  catch (error) { release(); throw error; }
}
