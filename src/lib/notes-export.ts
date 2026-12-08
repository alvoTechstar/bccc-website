import { AlignmentType, Document, HeadingLevel, Packer, Paragraph, TextRun } from "docx";
import { jsPDF } from "jspdf";

export interface ExportableNote {
  title: string;
  ref: string;
  body: string;
  createdAt: number;
  updatedAt: number;
}

export function noteFileSlug(title: string, fallback = "sermon-note"): string {
  const slug = (title || fallback).replace(/[^a-z0-9]+/gi, "-").toLowerCase().replace(/^-+|-+$/g, "");
  return slug || fallback;
}

function fmtNoteDate(ts: number): string {
  try {
    return new Date(ts).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
  } catch {
    return "";
  }
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function bodyParagraphs(body: string): string[] {
  return body.split("\n").map((l) => l.trim()).filter(Boolean);
}

/* ------------------------------- Word (.docx) ------------------------------ */

export async function exportNotesDocx(notes: ExportableNote[], filename: string): Promise<void> {
  const children: Paragraph[] = [
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: "BCC Church — Sermon Notes", bold: true, size: 40 })],
    }),
    new Paragraph({ children: [new TextRun({ text: `Exported ${fmtNoteDate(Date.now())} · ${notes.length} note${notes.length === 1 ? "" : "s"}`, italics: true, color: "808080" })] }),
    new Paragraph({ text: "" }),
  ];

  for (const n of notes) {
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun({ text: n.title?.trim() || "Untitled note", bold: true })],
      }),
      new Paragraph({
        children: [
          new TextRun({
            text: [fmtNoteDate(n.createdAt), n.ref ? `Scripture: ${n.ref}` : ""].filter(Boolean).join(" · "),
            italics: true,
            color: "808080",
          }),
        ],
      })
    );
    for (const para of bodyParagraphs(n.body)) {
      children.push(new Paragraph({ children: [new TextRun({ text: para })] }));
    }
    children.push(new Paragraph({ text: "" }));
  }

  const doc = new Document({ sections: [{ children }] });
  const blob = await Packer.toBlob(doc);
  downloadBlob(blob, filename);
}

/* --------------------------------- PDF (.pdf) ------------------------------ */

export function exportNotesPdf(notes: ExportableNote[], filename: string): void {
  const pdf = new jsPDF({ unit: "mm", format: "a4" });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 15;
  const maxWidth = pageWidth - margin * 2;
  let y = margin;

  const need = (h: number) => {
    if (y + h > pageHeight - margin) {
      pdf.addPage();
      y = margin;
    }
  };

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(18);
  pdf.text("BCC Church — Sermon Notes", pageWidth / 2, y, { align: "center" });
  y += 8;
  pdf.setFont("helvetica", "italic");
  pdf.setFontSize(10);
  pdf.setTextColor(130);
  pdf.text(`Exported ${fmtNoteDate(Date.now())} · ${notes.length} note${notes.length === 1 ? "" : "s"}`, margin, y);
  pdf.setTextColor(0);
  y += 8;

  for (const n of notes) {
    need(24);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(14);
    const titleLines = pdf.splitTextToSize(n.title?.trim() || "Untitled note", maxWidth);
    pdf.text(titleLines, margin, y);
    y += titleLines.length * 6.5;

    const meta = [fmtNoteDate(n.createdAt), n.ref ? `Scripture: ${n.ref}` : ""].filter(Boolean).join(" · ");
    if (meta) {
      pdf.setFont("helvetica", "italic");
      pdf.setFontSize(10);
      pdf.setTextColor(130);
      const metaLines = pdf.splitTextToSize(meta, maxWidth);
      need(metaLines.length * 5);
      pdf.text(metaLines, margin, y);
      y += metaLines.length * 5 + 2;
      pdf.setTextColor(0);
    }

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(11);
    for (const para of bodyParagraphs(n.body)) {
      const lines = pdf.splitTextToSize(para, maxWidth);
      for (const line of lines) {
        need(6);
        pdf.text(line, margin, y);
        y += 6;
      }
      y += 2;
    }
    y += 6;
  }

  pdf.save(filename);
}
