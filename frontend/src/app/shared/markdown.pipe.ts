import { Pipe, PipeTransform, inject } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function inline(text: string): string {
  return text
    .replace(/`([^`]+)`/g, '<code class="rounded-md bg-indigo-50 px-1.5 py-0.5 font-mono text-[0.85em] text-brand-dark">$1</code>')
    .replace(/\*\*(.+?)\*\*/g, '<strong class="font-extrabold text-ink">$1</strong>');
}

function render(markdown: string): string {
  const lines = markdown.split(/\r?\n/);
  const html: string[] = [];
  let paragraph: string[] = [];
  let inList = false;
  let inCode = false;
  let code: string[] = [];

  const flushParagraph = () => {
    if (paragraph.length) {
      html.push(`<p class="mb-3 leading-relaxed text-ink/80">${inline(paragraph.join(' '))}</p>`);
      paragraph = [];
    }
  };

  const closeList = () => {
    if (inList) {
      html.push('</ul>');
      inList = false;
    }
  };

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      if (inCode) {
        html.push(
          `<pre class="mb-4 overflow-x-auto rounded-2xl border-[3px] border-ink bg-ink px-4 py-3 text-sm leading-relaxed text-emerald-200"><code>${escapeHtml(code.join('\n'))}</code></pre>`,
        );
        code = [];
        inCode = false;
      } else {
        flushParagraph();
        closeList();
        inCode = true;
      }
      continue;
    }

    if (inCode) {
      code.push(line);
      continue;
    }

    if (!line.trim()) {
      flushParagraph();
      closeList();
      continue;
    }

    const heading = line.match(/^(#{2,3})\s+(.*)$/);
    if (heading) {
      flushParagraph();
      closeList();
      const size = heading[1].length === 2 ? 'text-xl' : 'text-lg';
      html.push(`<h3 class="${size} mb-2 mt-4 text-ink">${inline(escapeHtml(heading[2]))}</h3>`);
      continue;
    }

    const item = line.match(/^-\s+(.*)$/);
    if (item) {
      flushParagraph();
      if (!inList) {
        html.push('<ul class="mb-3 ml-5 list-disc space-y-1 text-ink/80">');
        inList = true;
      }
      html.push(`<li>${inline(escapeHtml(item[1]))}</li>`);
      continue;
    }

    paragraph.push(escapeHtml(line.trim()));
  }

  if (inCode && code.length) {
    html.push(`<pre class="mb-4"><code>${escapeHtml(code.join('\n'))}</code></pre>`);
  }
  flushParagraph();
  closeList();

  return html.join('');
}

@Pipe({ name: 'markdown', standalone: true })
export class MarkdownPipe implements PipeTransform {
  private readonly sanitizer = inject(DomSanitizer);

  transform(value: string | null | undefined): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(render(value ?? ''));
  }
}
