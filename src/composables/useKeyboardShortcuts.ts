import { onMounted, onUnmounted } from "vue";
import { useEditorStore } from "../stores/editor";
import { useFileSystem } from "./useFileSystem";


export function useKeyboardShortcuts() {
  const store = useEditorStore();
  const { openFile, saveFile, newFile } = useFileSystem();

  function handleKeydown(e: KeyboardEvent) {
    const mod = e.metaKey || e.ctrlKey;

    // Save
    if (mod && e.key === "s") {
      e.preventDefault();
      saveFile();
      return;
    }

    // Open
    if (mod && e.key === "o") {
      e.preventDefault();
      openFile();
      return;
    }

    // New
    if (mod && e.key === "n") {
      e.preventDefault();
      newFile();
      return;
    }

    // Bold
    if (mod && e.key === "b") {
      e.preventDefault();
      store.insertFormatting("**", "**");
      return;
    }

    // Italic
    if (mod && e.key === "i") {
      e.preventDefault();
      store.insertFormatting("*", "*");
      return;
    }

    // Layout mode shortcuts
    if (mod && e.key === "1") {
      e.preventDefault();
      store.setLayoutMode("split");
      return;
    }
    if (mod && e.key === "2") {
      e.preventDefault();
      store.setLayoutMode("preview");
      return;
    }
    if (mod && e.key === "3") {
      e.preventDefault();
      store.setLayoutMode("focus");
      return;
    }
  }

  onMounted(() => {
    window.addEventListener("keydown", handleKeydown);
  });

  onUnmounted(() => {
    window.removeEventListener("keydown", handleKeydown);
  });
}
