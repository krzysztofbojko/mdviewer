import { message } from "@tauri-apps/plugin-dialog";

export function basename(path: string): string {
  return path.split(/[/\\]/).pop() || "Untitled";
}

export async function showError(action: string, e: unknown): Promise<void> {
  await message(`Failed to ${action}: ${e}`, { title: "Error", kind: "error" });
}
