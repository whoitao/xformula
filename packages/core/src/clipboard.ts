export interface CopyEnv {
  desktopCopy?: (text: string) => Promise<unknown>;
  desktopCopyHtml?: (html: string, text: string) => Promise<unknown>;
  desktopCopyImage?: (rgbaBase64: string, width: number, height: number) => Promise<unknown>;
  tauriInvoke?: (cmd: string, args?: Record<string, unknown>) => Promise<unknown>;
  clipboardWrite?: (text: string) => Promise<void>;
  clipboardWriteHtml?: (html: string, text: string) => Promise<void>;
  clipboardWriteImage?: (blob: Blob, mime: string, altText?: string) => Promise<void>;
  legacyCopy?: (text: string) => boolean;
  legacyCopyHtml?: (html: string) => boolean;
}

interface DesktopBridgeGlobal {
  copyText?: (text: string) => Promise<unknown>;
  copyHtml?: (html: string, text: string) => Promise<unknown>;
  copyImage?: (rgbaBase64: string, width: number, height: number) => Promise<unknown>;
}

interface TauriGlobal {
  core?: { invoke?: (cmd: string, args?: Record<string, unknown>) => Promise<unknown> };
}

export function resolveCopyEnv(): CopyEnv {
  if (typeof window === 'undefined') return {};
  const tauri = (window as unknown as { __TAURI__?: TauriGlobal }).__TAURI__;
  const env: CopyEnv = {};
  const desktop = (window as unknown as { __XFORMULA_DESKTOP__?: DesktopBridgeGlobal }).__XFORMULA_DESKTOP__;
  if (desktop?.copyText) env.desktopCopy = desktop.copyText.bind(desktop);
  if (desktop?.copyHtml) env.desktopCopyHtml = desktop.copyHtml.bind(desktop);
  if (desktop?.copyImage) env.desktopCopyImage = desktop.copyImage.bind(desktop);
  if (tauri?.core?.invoke) env.tauriInvoke = tauri.core.invoke.bind(tauri.core);
  if (navigator.clipboard?.writeText) {
    env.clipboardWrite = (text) => navigator.clipboard.writeText(text);
  }
  if (navigator.clipboard?.write && typeof ClipboardItem !== 'undefined') {
    env.clipboardWriteHtml = (html, text) =>
      navigator.clipboard.write([
        new ClipboardItem({
          'text/html': new Blob([html], { type: 'text/html' }),
          'text/plain': new Blob([text], { type: 'text/plain' }),
        }),
      ]);
    env.clipboardWriteImage = (blob, mime, altText) => {
      const items: Record<string, Blob> = { [mime]: blob };
      if (altText) items['text/plain'] = new Blob([altText], { type: 'text/plain' });
      return navigator.clipboard.write([new ClipboardItem(items)]);
    };
  }
  env.legacyCopy = (text) => {
    if (typeof document === 'undefined') return false;
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      return ok;
    } catch {
      return false;
    }
  };
  env.legacyCopyHtml = (html) => {
    if (typeof document === 'undefined') return false;
    try {
      const holder = document.createElement('div');
      holder.contentEditable = 'true';
      holder.innerHTML = html;
      holder.style.position = 'fixed';
      holder.style.left = '-10000px';
      holder.style.top = '0';
      holder.style.opacity = '0';
      document.body.appendChild(holder);
      const range = document.createRange();
      range.selectNodeContents(holder);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      const ok = document.execCommand('copy');
      selection?.removeAllRanges();
      holder.remove();
      return ok;
    } catch {
      return false;
    }
  };
  return env;
}

export async function copyText(text: string, env: CopyEnv = resolveCopyEnv()): Promise<boolean> {
  if (env.desktopCopy) {
    try {
      await env.desktopCopy(text);
      return true;
    } catch {
      // fall through to tauri / web clipboard
    }
  }
  if (env.tauriInvoke) {
    try {
      await env.tauriInvoke('copy_text', { text });
      return true;
    } catch {
      // fall through to web clipboard
    }
  }
  if (env.clipboardWrite) {
    try {
      await env.clipboardWrite(text);
      return true;
    } catch {
      // fall through to legacy copy
    }
  }
  if (env.legacyCopy) {
    try {
      return env.legacyCopy(text);
    } catch {
      return false;
    }
  }
  return false;
}

export async function copyHtml(
  html: string,
  text: string,
  env: CopyEnv = resolveCopyEnv()
): Promise<boolean> {
  if (env.desktopCopyHtml) {
    try {
      await env.desktopCopyHtml(html, text);
      return true;
    } catch {
      // fall through to web clipboard
    }
  }
  if (env.clipboardWriteHtml) {
    try {
      await env.clipboardWriteHtml(html, text);
      return true;
    } catch {
      // fall through to legacy html copy
    }
  }
  if (env.legacyCopyHtml) {
    try {
      if (env.legacyCopyHtml(html)) return true;
    } catch {
      // fall through
    }
  }
  return false;
}

export async function copyImage(
  image: { pngBlob?: Blob; mime: string; blob: Blob; rgbaBase64: string; width: number; height: number },
  altText: string,
  env: CopyEnv = resolveCopyEnv()
): Promise<boolean> {
  if (env.desktopCopyImage) {
    try {
      await env.desktopCopyImage(image.rgbaBase64, image.width, image.height);
      return true;
    } catch {
      // fall through to web clipboard
    }
  }
  if (env.clipboardWriteImage) {
    try {
      const blob = image.mime === 'image/png' && image.pngBlob ? image.pngBlob : image.blob;
      await env.clipboardWriteImage(blob, image.mime, altText);
      return true;
    } catch {
      // fall through
    }
  }
  return false;
}
