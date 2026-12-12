import { NextResponse } from 'next/server';
import {
  certificates,
  education,
  experience,
  links,
  person,
  practice,
  projects,
  referenceLine,
  skills,
  tryhackme,
  writing,
} from '@/lib/content';

function escapePdfText(input: string): string {
  return input
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/[^\x20-\x7E]/g, ' ');
}

function buildSimplePdf(lines: { text: string; size: number; bold?: boolean }[]): Uint8Array {
  const pageHeight = 792;
  const marginX = 50;
  let y = pageHeight - 54;
  const contentOps: string[] = ['BT'];

  for (const line of lines) {
    const step = Math.round(line.size * 1.42);
    if (y < 48) break;
    const fontKey = line.bold ? '/F2' : '/F1';
    contentOps.push(`${fontKey} ${line.size} Tf`);
    contentOps.push(`1 0 0 1 ${marginX} ${y} Tm`);
    contentOps.push(`(${escapePdfText(line.text)}) Tj`);
    y -= step;
  }
  contentOps.push('ET');
  const stream = contentOps.join('\n');

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;

  return new TextEncoder().encode(pdf);
}

export async function GET() {
  const lines: { text: string; size: number; bold?: boolean }[] = [
    { text: person.name, size: 18, bold: true },
    { text: person.headline, size: 10 },
    {
      text: `${person.city}  |  ${person.email}${person.showPhone ? `  |  ${person.phone}` : ''}`,
      size: 9,
    },
    { text: links.map((l) => `${l.label}: ${l.url}`).slice(0, 3).join('  |  '), size: 8 },
    { text: '', size: 6 },
    { text: 'EDUCATION', size: 10, bold: true },
    ...education.map((e) => ({
      text: `${e.school} - ${e.degree} (${e.period})`,
      size: 9,
    })),
    { text: '', size: 6 },
    { text: 'EXPERIENCE', size: 10, bold: true },
    ...experience.map((e) => ({
      text: `${e.role}, ${e.org} (${e.period}) - ${e.detail}`,
      size: 9,
    })),
    { text: '', size: 6 },
    { text: `SECURITY PRACTICE (${tryhackme})`, size: 10, bold: true },
    ...practice.map((p) => ({ text: `- ${p}`, size: 8 })),
    { text: '', size: 6 },
    { text: 'PROJECTS', size: 10, bold: true },
    ...projects.map((p) => ({
      text: `${p.name} (${p.year}): ${p.line} [${p.stack.join(', ')}]`,
      size: 8,
    })),
    { text: '', size: 6 },
    { text: 'SKILLS', size: 10, bold: true },
    { text: `Security: ${skills.security.join(', ')}`, size: 8 },
    { text: `Tooling: ${skills.tooling.join(', ')}`, size: 8 },
    { text: `Cloud: ${skills.cloud.join(', ')}`, size: 8 },
    { text: `Software: ${skills.software.join(', ')}`, size: 8 },
    { text: `Operations: ${skills.operations.join(', ')}`, size: 8 },
    { text: '', size: 6 },
    { text: `CERTIFICATES (${certificates.length})`, size: 10, bold: true },
    ...certificates.slice(0, 8).map((c) => ({
      text: `${c.title} - ${c.issuer} (${c.date})`,
      size: 8,
    })),
    { text: '', size: 5 },
    { text: `WRITING: ${writing[0].title} (${writing[0].date}, ${writing[0].read})`, size: 8 },
    { text: referenceLine, size: 8 },
  ];

  const pdfBytes = buildSimplePdf(lines);

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'inline; filename="Emrul-Hossain-Resume.pdf"',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
