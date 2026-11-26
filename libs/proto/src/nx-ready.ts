export async function signalReadyToNx(url: string): Promise<void> {
  if (!process.env.NX_READY_SIGNAL_SOCKET) return;
  try {
    // new Function keeps webpack from bundling @nx/js (a devDependency)
    const load = new Function('s', 'return import(s)') as (
      s: string,
    ) => Promise<{ emitReadySignal(server?: string): boolean }>;
    (await load('@nx/js/ready-signal')).emitReadySignal(`grpc://${url}`);
  } catch {
    // @nx/js isn't installed
  }
}
