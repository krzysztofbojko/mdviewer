import { type Ref, onMounted, onUnmounted } from "vue";
import { useEditorStore } from "../stores/editor";
import { useFileSystem } from "./useFileSystem";

export function useKeyboardShortcuts(sidebarOpen: Ref<boolean>) {
  const store = useEditorStore();
  const { openFile, saveFile, newFile } = useFileSystem();

  function handleKeydown(e: KeyboardEvent) {
    const mod = e.metaKey || e.ctrlKey;
    if (!mod) return;

    if (e.key === "s") {
      e.preventDefault();
      saveFile();
      return;
    }
    if (e.key === "o") {
      e.preventDefault();
      openFile();
      return;
    }
    if (e.key === "n") {
      e.preventDefault();
      newFile();
      return;
    }
    if (e.key === "b") {
      e.preventDefault();
      store.insertFormatting("**", "**");
      return;
    }
    if (e.key === "i") {
      e.preventDefault();
      store.insertFormatting("*", "*");
      return;
    }
    if (e.key === "\\") {
      e.preventDefault();
      sidebarOpen.value = !sidebarOpen.value;
      return;
    }
    if (e.key === "1") {
      e.preventDefault();
      store.setLayoutMode("split");
      return;
    }
    if (e.key === "2") {
      e.preventDefault();
      store.setLayoutMode("preview");
      return;
    }
    if (e.key === "3") {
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
