export function download(name: string, content: string | Uint8Array) {
  const a = document.createElement("a");
  a.download = name;
  a.href = URL.createObjectURL(
    new Blob([typeof content === "string" ? content : new Uint8Array(content)]),
  );
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
