// VIOLATION of n-render-error-leaves-partial-ui.
// Nothing contains the failure, so an error raised while producing one part
// takes the rest with it and no report reaches the application.
export function Boom(): JSX.Element {
  throw new Error('while producing this part');
}

export function Page({ report }: { report: (e: unknown) => void }) {
  void report;
  return (
    <div>
      <header data-header>still here</header>
      <Boom />
    </div>
  );
}
