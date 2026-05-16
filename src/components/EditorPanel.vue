<template>
  <div class="editor-pane pane pane-editor">
    <textarea
      ref="textareaEl"
      id="editor-textarea"
      class="editor-textarea"
      :class="fontClassMap[store.editorFont]"
      :value="store.content"
      placeholder="Start writing..."
      @input="onInput"
      @scroll="onScroll"
    ></textarea>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { useEditorStore, fontClassMap } from "../stores/editor";
import { useMarkdown } from "../composables/useMarkdown";

const store = useEditorStore();
const { extractHeadings, findLastHeadingIndex } = useMarkdown();
const emit = defineEmits<{ scroll: [headingIndex: number] }>();

const textareaEl = ref<HTMLTextAreaElement | null>(null);
const lineHeight = ref(24);

const headings = computed(() => extractHeadings(store.content));

function cacheLineHeight() {
  if (textareaEl.value) {
    const style = getComputedStyle(textareaEl.value);
    lineHeight.value = parseFloat(style.lineHeight) || 24;
  }
}

function onInput(e: Event) {
  const target = e.target as HTMLTextAreaElement;
  if (!lineHeight.value || lineHeight.value === 24) cacheLineHeight();
  store.setContent(target.value);
}

function onScroll() {
  const el = textareaEl.value;
  if (!el) return;
  if (!lineHeight.value || lineHeight.value === 24) cacheLineHeight();
  const firstVisibleLine = Math.floor(el.scrollTop / lineHeight.value);
  emit("scroll", findLastHeadingIndex(headings.value, firstVisibleLine));
}

function scrollToHeading(headingIndex: number) {
  const el = textareaEl.value;
  if (!el || headingIndex < 0) return;
  const h = headings.value[headingIndex];
  if (!h) return;
  el.scrollTop = h.line * lineHeight.value;
}

defineExpose({ syncScroll: scrollToHeading });
</script>
