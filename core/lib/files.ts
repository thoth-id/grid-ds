export function saveFile(data: string | Blob, filename?: string): void {
  const url = typeof data === 'string' ? data : URL.createObjectURL(data);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename || '';
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  a.remove();
  if (typeof data !== 'string') setTimeout(() => { URL.revokeObjectURL(url); }, 1000);
}

export function fileSize(b: number): string {
  if (b < 1024) return b + ' B';
  if (b < 1048576) return (b / 1024).toFixed(b < 10240 ? 1 : 0) + ' KB';
  return (b / 1048576).toFixed(1) + ' MB';
}

// The only place that reads `accept`: the native attribute and the check of a dropped file.
export function fileAccept(accept?: string[] | null): { attr: string | undefined; allows(file: { name: string; type?: string }): boolean } {
  const rules = Array.isArray(accept) ? accept.map((s) => String(s).trim().toLowerCase()).filter((r) => r && r !== '*' && r !== '*/*') : [];
  return {
    attr: rules.length ? rules.join(',') : undefined,
    allows(file) {
      if (!rules.length) return true;
      const name = file.name.toLowerCase(), type = (file.type || '').toLowerCase();
      return rules.some((r) => {
        if (r.charAt(0) === '.') return name.slice(-r.length) === r;
        if (r.slice(-2) === '/*') return type.indexOf(r.slice(0, -1)) === 0;
        return type === r;
      });
    }
  };
}

export function fileSame(a: File, b: File): boolean { return a.name === b.name && a.size === b.size && a.lastModified === b.lastModified; }

export function fileList<T>(v: T | T[] | null | undefined): T[] { return v == null ? [] : Array.isArray(v) ? v : [v]; }
