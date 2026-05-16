import { useEditorStore } from "../stores/editor";
import { open, save, confirm, message } from "@tauri-apps/plugin-dialog";
import { readTextFile, writeTextFile } from "@tauri-apps/plugin-fs";

export function useFileSystem() {
  const store = useEditorStore();

  async function openFile() {
    try {
      const selected = await open({
        multiple: false,
        filters: [
          { name: "Markdown", extensions: ["md", "markdown", "txt"] },
        ],
      });
      if (!selected) return;

      const content = await readTextFile(selected);
      const name = selected.split(/[/\\]/).pop() || "Untitled";
      store.loadFile(selected, name, content);
    } catch (e) {
      await message(`Failed to open file: ${e}`, { title: "Error", kind: "error" });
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
      await message(`Failed to save file: ${e}`, { title: "Error", kind: "error" });
    }
  }

  async function saveFileAs() {
    try {
      const selected = await save({
        defaultPath: store.fileName,
        filters: [
          { name: "Markdown", extensions: ["md", "markdown", "txt"] },
        ],
      });
      if (!selected) return;

      await writeTextFile(selected, store.content);
      const name = selected.split(/[/\\]/).pop() || "Untitled";
      store.filePath = selected;
      store.fileName = name;
      store.markSaved();
    } catch (e) {
      await message(`Failed to save file: ${e}`, { title: "Error", kind: "error" });
    }
  }

  async function newFile() {
    if (store.isDirty) {
      const confirmed = await confirm(
        "You have unsaved changes. Create a new file?",
        { title: "Unsaved Changes", kind: "warning" },
      );
      if (!confirmed) return;
    }
    store.newFile();
    updateWindowTitle();
  }

  function updateWindowTitle() {
    document.title = store.title;
  }

  return { openFile, saveFile, saveFileAs, newFile, updateWindowTitle };
}
