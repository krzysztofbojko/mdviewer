import { marked } from "marked";
import Prism from "prismjs";
import "prismjs/components/prism-bash";
import "prismjs/components/prism-json";
import "prismjs/components/prism-yaml";
import "prismjs/components/prism-python";
import "prismjs/components/prism-rust";
import "prismjs/components/prism-javascript";
import "prismjs/components/prism-typescript";
import "prismjs/components/prism-css";
import "prismjs/components/prism-markdown";

marked.setOptions({
  breaks: true,
  gfm: true,
});

export interface HeadingInfo {
  level: number;
  text: string;
  line: number;
  charIndex: number;
}

export function useMarkdown() {
  function render(text: string): string {
    return marked.parse(text) as string;
  }

  function highlight(element: HTMLElement) {
    Prism.highlightAllUnder(element);
  }

  function extractHeadings(text: string): HeadingInfo[] {
    const result: HeadingInfo[] = [];
    let lineNum = 0;
    let charIdx = 0;
    for (const line of text.split("\n")) {
      const match = line.match(/^(#{1,6})\s+(.+)/);
      if (match) {
        result.push({
          level: match[1].length,
          text: match[2].trim(),
          line: lineNum,
          charIndex: charIdx,
        });
      }
      lineNum++;
      charIdx += line.length + 1; // +1 for \n
    }
    return result;
  }

  function findLastHeadingIndex(headings: HeadingInfo[], line: number): number {
    let idx = -1;
    for (let i = headings.length - 1; i >= 0; i--) {
      if (headings[i].line <= line) {
        idx = i;
        break;
      }
    }
    return idx;
  }

  return { render, highlight, extractHeadings, findLastHeadingIndex };
}
