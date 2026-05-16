import { useEditorStore } from "../stores/editor";
import { open, save, confirm } from "@tauri-apps/plugin-dialog";
import { readTextFile, writeTextFile } from "@tauri-apps/plugin-fs";
import { showError } from "../shared/utils";

const MARKDOWN_FILTER = { name: "Markdown", extensions: ["md", "markdown", "txt"] };

export function useFileSystem() {
  const store = useEditorStore();

  async function openFile() {
    try {
      const selected = await open({
        multiple: false,
        filters: [MARKDOWN_FILTER],
      });
      if (!selected) return;
      store.loadFile(selected, await readTextFile(selected));
    } catch (e) {
      await showError("open file", e);
    }
  }

  async function saveFile() {
    try {
      if (store.filePath) {
        await writeTextFile(store.filePath, store.content);
        store.markSaved();
      } else {
        await saveFileAs();
      }
    } catch (e) {
      await showError("save file", e);
    }
  }

  async function saveFileAs() {
    try {
      const selected = await save({
        defaultPath: store.fileName,
        filters: [MARKDOWN_FILTER],
      });
      if (!selected) return;

      await writeTextFile(selected, store.content);
      store.loadFile(selected, store.content);
      store.markSaved();
    } catch (e) {
      await showError("save file", e);
    }
  }

  async function newFile() {
    if (store.isDirty) {
      if (!await confirmUnsaved()) return;
    }
    store.newFile();
  }

  return { openFile, saveFile, saveFileAs, newFile };
}

export async function confirmUnsaved(): Promise<boolean> {
  return await confirm(
    "You have unsaved changes. Open this file?",
    { title: "Unsaved Changes", kind: "warning" },
  );
}
