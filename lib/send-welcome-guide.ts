// The destination only receives the draft after proving its window, origin and request ID.
export function sendWelcomeGuide(
  popup: Window,
  accountUrl: string,
  handoff: object,
  onSaved: () => void,
  setError: (message: string) => void,
) {
  const app = new URL(accountUrl);
  const nonce = crypto.randomUUID();
  const url = new URL("/welcome-import", app);
  url.searchParams.set("source", window.location.origin);
  url.searchParams.set("request", nonce);
  popup.location.replace(url.toString());

  const timeout = window.setTimeout(() => {
    cleanup();
    setError(
      "The app didn’t receive your guide. Keep this page open and try again.",
    );
  }, 30000);
  function receive(event: MessageEvent) {
    if (
      event.origin !== app.origin ||
      event.source !== popup ||
      event.data?.request !== nonce
    )
      return;
    if (event.data.type === "piads:welcome-ready")
      popup!.postMessage(
        { type: "piads:welcome-draft", request: nonce, draft: handoff },
        app.origin,
      );
    if (event.data.type === "piads:welcome-saved") {
      cleanup();
      onSaved();
    }
    if (event.data.type === "piads:welcome-error") {
      cleanup();
      setError(
        "The app couldn’t save your guide in this browser. Allow browser storage and try again.",
      );
    }
  }
  function cleanup() {
    window.clearTimeout(timeout);
    window.removeEventListener("message", receive);
  }
  window.addEventListener("message", receive);
  return cleanup;
}
