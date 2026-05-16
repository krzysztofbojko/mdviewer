<template>
  <div class="pane pane-preview">
    <div class="preview-header">
      <span class="preview-header-label">Preview</span>
    </div>
    <div class="preview-pane" ref="previewPane" @scroll="onScroll">
      <div
        class="preview-content"
        :class="fontClassMap[store.editorFont]"
        ref="previewContent"
        v-html="renderedHtml"
      ></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from "vue";
import { useEditorStore, fontClassMap } from "../stores/editor";
import { useMarkdown } from "../composables/useMarkdown";

const store = useEditorStore();
const { render, highlight } = useMarkdown();

const previewPane = ref<HTMLElement | null>(null);
const previewContent = ref<HTMLElement | null>(null);

const emit = defineEmits<{ scroll: [headingIndex: number] }>();

const renderedHtml = computed(() => render(store.content));

watch(renderedHtml, async () => {
  await nextTick();
  if (previewContent.value) {
    highlight(previewContent.value);
  }
});

let cachedHeadings: HTMLElement[] = [];
let cachedHeadingsValid = false;

function getDomHeadingElements(): HTMLElement[] {
  if (!previewContent.value) return [];
  if (!cachedHeadingsValid) {
    cachedHeadings = Array.from(
      previewContent.value.querySelectorAll("h1, h2, h3, h4, h5, h6"),
    ) as HTMLElement[];
    cachedHeadingsValid = true;
  }
  return cachedHeadings;
}

watch(renderedHtml, () => {
  cachedHeadingsValid = false;
});

function onScroll() {
  const pane = previewPane.value;
  if (!pane) return;
  const headingEls = getDomHeadingElements();
  let idx = -1;
  for (let i = headingEls.length - 1; i >= 0; i--) {
    if (headingEls[i].offsetTop <= pane.scrollTop + 60) {
      idx = i;
      break;
    }
  }
  emit("scroll", idx);
}

function scrollToHeading(headingIndex: number) {
  const pane = previewPane.value;
  if (!pane || headingIndex < 0) return;
  const headingEls = getDomHeadingElements();
  if (headingIndex < headingEls.length) {
    headingEls[headingIndex].scrollIntoView({ block: "start" });
  }
}

defineExpose({ syncScroll: scrollToHeading });
</script>
