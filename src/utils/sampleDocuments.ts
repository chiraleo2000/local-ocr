import type { SampleDoc, DoclingDocument } from '../types';

function createSvgDataUrl(svgContent: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svgContent)}`;
}

// 1. Financial Report Sample
const financialSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1100" width="800" height="1100" style="background:#ffffff; font-family:'Helvetica Neue', Arial, sans-serif;">
  <!-- Header Bar -->
  <rect x="40" y="40" width="720" height="70" rx="8" fill="#0f172a"/>
  <text x="65" y="82" fill="#ffffff" font-size="24" font-weight="bold">AURORA CORP FINANCIAL REPORT</text>
  <text x="65" y="100" fill="#94a3b8" font-size="13">Q4 &amp; Full Year Consolidated Financial Statement • SEC Form 10-K</text>

  <!-- Executive Summary -->
  <text x="40" y="150" fill="#0f172a" font-size="18" font-weight="bold">1. Executive Financial Highlights</text>
  <text x="40" y="175" fill="#334155" font-size="12">Aurora Corp delivered record quarterly revenue of $4.85B, representing a 28.4% year-over-year increase.</text>
  <text x="40" y="195" fill="#334155" font-size="12">Operating income surged to $1.12B driven by cloud infrastructure demand and enterprise software margin expansion.</text>

  <!-- Key Metrics Box -->
  <rect x="40" y="220" width="720" height="85" rx="6" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.5"/>
  <text x="60" y="248" fill="#64748B" font-size="11" font-weight="bold">TOTAL REVENUE</text>
  <text x="60" y="278" fill="#0f172a" font-size="22" font-weight="bold">$4,850M</text>
  <text x="60" y="295" fill="#10b981" font-size="11">▲ +28.4% YoY</text>

  <text x="240" y="248" fill="#64748B" font-size="11" font-weight="bold">NET INCOME</text>
  <text x="240" y="278" fill="#0f172a" font-size="22" font-weight="bold">$915M</text>
  <text x="240" y="295" fill="#10b981" font-size="11">▲ +34.1% YoY</text>

  <text x="420" y="248" fill="#64748B" font-size="11" font-weight="bold">DILUTED EPS</text>
  <text x="420" y="278" fill="#0f172a" font-size="22" font-weight="bold">$2.48</text>
  <text x="420" y="295" fill="#10b981" font-size="11">▲ vs $1.89 prior</text>

  <text x="600" y="248" fill="#64748B" font-size="11" font-weight="bold">OPERATING MARGIN</text>
  <text x="600" y="278" fill="#0f172a" font-size="22" font-weight="bold">23.1%</text>
  <text x="600" y="295" fill="#10b981" font-size="11">+180 bps</text>

  <!-- Table 1 Header -->
  <text x="40" y="340" fill="#0f172a" font-size="16" font-weight="bold">2. Consolidated Statements of Operations (Table 1)</text>
  
  <!-- Table Drawing -->
  <rect x="40" y="360" width="720" height="240" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5" rx="4"/>
  <rect x="40" y="360" width="720" height="35" fill="#1e293b"/>
  <text x="55" y="382" fill="#ffffff" font-size="12" font-weight="bold">Financial Metric</text>
  <text x="310" y="382" fill="#ffffff" font-size="12" font-weight="bold">Q4 2025</text>
  <text x="440" y="382" fill="#ffffff" font-size="12" font-weight="bold">Q4 2024</text>
  <text x="570" y="382" fill="#ffffff" font-size="12" font-weight="bold">FY 2025</text>
  <text x="690" y="382" fill="#ffffff" font-size="12" font-weight="bold">YoY (%)</text>

  <line x1="40" y1="430" x2="760" y2="430" stroke="#e2e8f0"/>
  <text x="55" y="418" fill="#1e293b" font-size="12" font-weight="600">Enterprise Cloud Revenue</text>
  <text x="310" y="418" fill="#334155" font-size="12">$2,840M</text>
  <text x="440" y="418" fill="#334155" font-size="12">$2,100M</text>
  <text x="570" y="418" fill="#334155" font-size="12">$10,420M</text>
  <text x="690" y="418" fill="#10b981" font-size="12">+35.2%</text>

  <rect x="40" y="430" width="720" height="35" fill="#f8fafc"/>
  <line x1="40" y1="465" x2="760" y2="465" stroke="#e2e8f0"/>
  <text x="55" y="453" fill="#1e293b" font-size="12" font-weight="600">Consumer Software &amp; Services</text>
  <text x="310" y="453" fill="#334155" font-size="12">$1,420M</text>
  <text x="440" y="453" fill="#334155" font-size="12">$1,250M</text>
  <text x="570" y="453" fill="#334155" font-size="12">$5,380M</text>
  <text x="690" y="453" fill="#10b981" font-size="12">+13.6%</text>

  <line x1="40" y1="500" x2="760" y2="500" stroke="#e2e8f0"/>
  <text x="55" y="488" fill="#1e293b" font-size="12" font-weight="600">Hardware &amp; AI Accelerators</text>
  <text x="310" y="488" fill="#334155" font-size="12">$590M</text>
  <text x="440" y="488" fill="#334155" font-size="12">$430M</text>
  <text x="570" y="488" fill="#334155" font-size="12">$2,110M</text>
  <text x="690" y="488" fill="#10b981" font-size="12">+37.2%</text>

  <rect x="40" y="500" width="720" height="35" fill="#f1f5f9"/>
  <line x1="40" y1="535" x2="760" y2="535" stroke="#cbd5e1" stroke-width="1.5"/>
  <text x="55" y="523" fill="#0f172a" font-size="12" font-weight="bold">Total Gross Revenue</text>
  <text x="310" y="523" fill="#0f172a" font-size="12" font-weight="bold">$4,850M</text>
  <text x="440" y="523" fill="#0f172a" font-size="12" font-weight="bold">$3,780M</text>
  <text x="570" y="523" fill="#0f172a" font-size="12" font-weight="bold">$17,910M</text>
  <text x="690" y="523" fill="#10b981" font-size="12" font-weight="bold">+28.4%</text>

  <line x1="40" y1="565" x2="760" y2="565" stroke="#e2e8f0"/>
  <text x="55" y="555" fill="#1e293b" font-size="12">Cost of Goods &amp; Hosting (COGS)</text>
  <text x="310" y="555" fill="#334155" font-size="12">($1,455M)</text>
  <text x="440" y="555" fill="#334155" font-size="12">($1,210M)</text>
  <text x="570" y="555" fill="#334155" font-size="12">($5,550M)</text>
  <text x="690" y="555" fill="#334155" font-size="12">+20.2%</text>

  <text x="55" y="588" fill="#0f172a" font-size="12" font-weight="bold">Net Operating Income</text>
  <text x="310" y="588" fill="#0f172a" font-size="12" font-weight="bold">$1,120M</text>
  <text x="440" y="588" fill="#0f172a" font-size="12" font-weight="bold">$805M</text>
  <text x="570" y="588" fill="#0f172a" font-size="12" font-weight="bold">$4,180M</text>
  <text x="690" y="588" fill="#10b981" font-size="12" font-weight="bold">+39.1%</text>

  <!-- Segment Notes -->
  <text x="40" y="635" fill="#0f172a" font-size="16" font-weight="bold">3. Geographic &amp; Segment Analysis</text>
  <text x="40" y="660" fill="#334155" font-size="12">North America revenue accounted for 54% of global receipts ($2.62B), while APAC demonstrated the highest relative</text>
  <text x="40" y="680" fill="#334155" font-size="12">annual growth velocity at 42% YoY following regional data center expansions in Tokyo and Singapore.</text>

  <!-- Table 2: Balance Sheet summary -->
  <rect x="40" y="710" width="720" height="180" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5" rx="4"/>
  <rect x="40" y="710" width="720" height="30" fill="#334155"/>
  <text x="55" y="730" fill="#ffffff" font-size="11" font-weight="bold">Balance Sheet Snapshot (In Millions)</text>
  <text x="360" y="730" fill="#ffffff" font-size="11" font-weight="bold">As of Dec 31, 2025</text>
  <text x="560" y="730" fill="#ffffff" font-size="11" font-weight="bold">As of Dec 31, 2024</text>

  <line x1="40" y1="770" x2="760" y2="770" stroke="#e2e8f0"/>
  <text x="55" y="760" fill="#1e293b" font-size="11">Cash, Cash Equivalents &amp; Short-term ST Investments</text>
  <text x="360" y="760" fill="#334155" font-size="11">$8,450</text>
  <text x="560" y="760" fill="#334155" font-size="11">$6,120</text>

  <line x1="40" y1="800" x2="760" y2="800" stroke="#e2e8f0"/>
  <text x="55" y="790" fill="#1e293b" font-size="11">Property, Plant &amp; Equipment (Data Centers)</text>
  <text x="360" y="790" fill="#334155" font-size="11">$14,200</text>
  <text x="560" y="790" fill="#334155" font-size="11">$11,800</text>

  <line x1="40" y1="830" x2="760" y2="830" stroke="#e2e8f0"/>
  <text x="55" y="820" fill="#1e293b" font-size="11">Total Assets</text>
  <text x="360" y="820" fill="#0f172a" font-size="11" font-weight="bold">$28,950</text>
  <text x="560" y="820" fill="#0f172a" font-size="11" font-weight="bold">$23,410</text>

  <line x1="40" y1="860" x2="760" y2="860" stroke="#e2e8f0"/>
  <text x="55" y="850" fill="#1e293b" font-size="11">Long-term Debt Obligations</text>
  <text x="360" y="850" fill="#334155" font-size="11">$4,100</text>
  <text x="560" y="850" fill="#334155" font-size="11">$4,300</text>

  <text x="55" y="880" fill="#0f172a" font-size="11" font-weight="bold">Total Stockholders' Equity</text>
  <text x="360" y="880" fill="#0f172a" font-size="11" font-weight="bold">$19,450</text>
  <text x="560" y="880" fill="#0f172a" font-size="11" font-weight="bold">$15,100</text>

  <!-- Footer -->
  <line x1="40" y1="920" x2="760" y2="920" stroke="#cbd5e1"/>
  <text x="40" y="945" fill="#64748B" font-size="10">Page 1 of 1 • Docling Open-Source Document Pipeline • Audited by Ernst &amp; Young LLP</text>
  <text x="660" y="945" fill="#64748B" font-size="10">CONFIDENTIAL</text>
</svg>`;

export const SAMPLE_DOCUMENTS: SampleDoc[] = [
  {
    id: 'sample-financial',
    name: 'Aurora_Corp_Q4_Financial_Report.pdf',
    category: 'Financial Report',
    description: 'Consolidated income statements, multi-column financial tables, EPS highlights, and balance sheet.',
    thumbnailUrl: createSvgDataUrl(financialSvg),
    data: {
      metadata: {
        filename: 'Aurora_Corp_Q4_Financial_Report.pdf',
        fileSizeBytes: 428190,
        fileType: 'application/pdf',
        pageCount: 1,
        processingTimeMs: 1240,
        model: 'Docling v2.1 + TableFormer Engine',
        imageDimensions: { width: 800, height: 1100 }
      },
      summary: {
        totalWords: 340,
        totalCharacters: 2180,
        totalHeadings: 4,
        totalParagraphs: 3,
        totalTables: 2,
        totalKeyValues: 5,
        totalImages: 0,
        readingTimeMinutes: 1.5
      },
      elements: [
        {
          id: 'el-title-1',
          type: 'title',
          level: 1,
          label: 'title',
          text: 'AURORA CORP FINANCIAL REPORT',
          bbox: { ymin: 36, xmin: 50, ymax: 100, xmax: 950 },
          page: 1,
          confidence: 0.99
        },
        {
          id: 'el-caption-1',
          type: 'caption',
          label: 'subtitle',
          text: 'Q4 & Full Year Consolidated Financial Statement • SEC Form 10-K',
          bbox: { ymin: 91, xmin: 80, ymax: 105, xmax: 900 },
          page: 1,
          confidence: 0.97
        },
        {
          id: 'el-h1-1',
          type: 'heading',
          level: 1,
          label: 'section_heading',
          text: '1. Executive Financial Highlights',
          bbox: { ymin: 136, xmin: 50, ymax: 155, xmax: 480 },
          page: 1,
          confidence: 0.98
        },
        {
          id: 'el-p-1',
          type: 'paragraph',
          label: 'paragraph_body',
          text: 'Aurora Corp delivered record quarterly revenue of $4.85B, representing a 28.4% year-over-year increase. Operating income surged to $1.12B driven by cloud infrastructure demand and enterprise software margin expansion.',
          bbox: { ymin: 159, xmin: 50, ymax: 200, xmax: 950 },
          page: 1,
          confidence: 0.96
        },
        {
          id: 'el-kv-1',
          type: 'key_value',
          label: 'key_value_item',
          text: 'TOTAL REVENUE: $4,850M (▲ +28.4% YoY)',
          bbox: { ymin: 200, xmin: 50, ymax: 280, xmax: 275 },
          page: 1,
          confidence: 0.99,
          keyValue: { key: 'TOTAL REVENUE', value: '$4,850M (+28.4% YoY)', confidence: 0.99 }
        },
        {
          id: 'el-kv-2',
          type: 'key_value',
          label: 'key_value_item',
          text: 'NET INCOME: $915M (▲ +34.1% YoY)',
          bbox: { ymin: 200, xmin: 275, ymax: 280, xmax: 500 },
          page: 1,
          confidence: 0.99,
          keyValue: { key: 'NET INCOME', value: '$915M (+34.1% YoY)', confidence: 0.99 }
        },
        {
          id: 'el-kv-3',
          type: 'key_value',
          label: 'key_value_item',
          text: 'DILUTED EPS: $2.48',
          bbox: { ymin: 200, xmin: 500, ymax: 280, xmax: 725 },
          page: 1,
          confidence: 0.98,
          keyValue: { key: 'DILUTED EPS', value: '$2.48 vs $1.89 prior', confidence: 0.98 }
        },
        {
          id: 'el-kv-4',
          type: 'key_value',
          label: 'key_value_item',
          text: 'OPERATING MARGIN: 23.1%',
          bbox: { ymin: 200, xmin: 725, ymax: 280, xmax: 950 },
          page: 1,
          confidence: 0.97,
          keyValue: { key: 'OPERATING MARGIN', value: '23.1% (+180 bps)', confidence: 0.97 }
        },
        {
          id: 'el-h1-2',
          type: 'heading',
          level: 1,
          label: 'section_heading',
          text: '2. Consolidated Statements of Operations (Table 1)',
          bbox: { ymin: 309, xmin: 50, ymax: 327, xmax: 680 },
          page: 1,
          confidence: 0.98
        },
        {
          id: 'el-table-1',
          type: 'table',
          label: 'table_grid',
          bbox: { ymin: 327, xmin: 50, ymax: 545, xmax: 950 },
          page: 1,
          confidence: 0.99,
          tableData: {
            id: 'tbl-operations-q4',
            title: 'Consolidated Statements of Operations',
            columns: ['Financial Metric', 'Q4 2025', 'Q4 2024', 'FY 2025', 'YoY (%)'],
            rows: [
              ['Enterprise Cloud Revenue', '$2,840M', '$2,100M', '$10,420M', '+35.2%'],
              ['Consumer Software & Services', '$1,420M', '$1,250M', '$5,380M', '+13.6%'],
              ['Hardware & AI Accelerators', '$590M', '$430M', '$2,110M', '+37.2%'],
              ['Total Gross Revenue', '$4,850M', '$3,780M', '$17,910M', '+28.4%'],
              ['Cost of Goods & Hosting (COGS)', '($1,455M)', '($1,210M)', '($5,550M)', '+20.2%'],
              ['Net Operating Income', '$1,120M', '$805M', '$4,180M', '+39.1%']
            ],
            rowCount: 6,
            colCount: 5,
            bbox: { ymin: 327, xmin: 50, ymax: 545, xmax: 950 },
            page: 1,
            confidence: 0.99,
            markdown: `| Financial Metric | Q4 2025 | Q4 2024 | FY 2025 | YoY (%) |\n|---|---|---|---|---|\n| Enterprise Cloud Revenue | $2,840M | $2,100M | $10,420M | +35.2% |\n| Consumer Software & Services | $1,420M | $1,250M | $5,380M | +13.6% |\n| Hardware & AI Accelerators | $590M | $430M | $2,110M | +37.2% |\n| Total Gross Revenue | $4,850M | $3,780M | $17,910M | +28.4% |\n| Cost of Goods & Hosting (COGS) | ($1,455M) | ($1,210M) | ($5,550M) | +20.2% |\n| Net Operating Income | $1,120M | $805M | $4,180M | +39.1% |`,
            csv: `Financial Metric,Q4 2025,Q4 2024,FY 2025,YoY (%)\nEnterprise Cloud Revenue,$2840M,$2100M,$10420M,+35.2%\nConsumer Software & Services,$1420M,$1250M,$5380M,+13.6%\nHardware & AI Accelerators,$590M,$430M,$2110M,+37.2%\nTotal Gross Revenue,$4850M,$3780M,$17910M,+28.4%\nCost of Goods & Hosting (COGS),($1455M),($1210M),($5550M),+20.2%\nNet Operating Income,$1120M,$805M,$4180M,+39.1%`
          }
        },
        {
          id: 'el-h1-3',
          type: 'heading',
          level: 1,
          label: 'section_heading',
          text: '3. Geographic & Segment Analysis',
          bbox: { ymin: 577, xmin: 50, ymax: 595, xmax: 520 },
          page: 1,
          confidence: 0.97
        },
        {
          id: 'el-p-2',
          type: 'paragraph',
          label: 'paragraph_body',
          text: 'North America revenue accounted for 54% of global receipts ($2.62B), while APAC demonstrated the highest relative annual growth velocity at 42% YoY following regional data center expansions in Tokyo and Singapore.',
          bbox: { ymin: 600, xmin: 50, ymax: 636, xmax: 950 },
          page: 1,
          confidence: 0.95
        },
        {
          id: 'el-table-2',
          type: 'table',
          label: 'table_grid',
          bbox: { ymin: 645, xmin: 50, ymax: 818, xmax: 950 },
          page: 1,
          confidence: 0.98,
          tableData: {
            id: 'tbl-balance-sheet',
            title: 'Balance Sheet Snapshot (In Millions)',
            columns: ['Balance Sheet Snapshot (In Millions)', 'As of Dec 31, 2025', 'As of Dec 31, 2024'],
            rows: [
              ['Cash, Cash Equivalents & ST Investments', '$8,450', '$6,120'],
              ['Property, Plant & Equipment (Data Centers)', '$14,200', '$11,800'],
              ['Total Assets', '$28,950', '$23,410'],
              ['Long-term Debt Obligations', '$4,100', '$4,300'],
              ["Total Stockholders' Equity", '$19,450', '$15,100']
            ],
            rowCount: 5,
            colCount: 3,
            bbox: { ymin: 645, xmin: 50, ymax: 818, xmax: 950 },
            page: 1,
            confidence: 0.98,
            markdown: `| Balance Sheet Snapshot (In Millions) | As of Dec 31, 2025 | As of Dec 31, 2024 |\n|---|---|---|\n| Cash, Cash Equivalents & ST Investments | $8,450 | $6,120 |\n| Property, Plant & Equipment (Data Centers) | $14,200 | $11,800 |\n| Total Assets | $28,950 | $23,410 |\n| Long-term Debt Obligations | $4,100 | $4,300 |\n| Total Stockholders' Equity | $19,450 | $15,100 |`,
            csv: `Balance Sheet Snapshot (In Millions),As of Dec 31 2025,As of Dec 31 2024\nCash Cash Equivalents & ST Investments,$8450,$6120\nProperty Plant & Equipment (Data Centers),$14200,$11800\nTotal Assets,$28950,$23410\nLong-term Debt Obligations,$4100,$4300\nTotal Stockholders' Equity,$19450,$15100`
          }
        },
        {
          id: 'el-footer-1',
          type: 'footer',
          label: 'page_footer',
          text: 'Page 1 of 1 • Docling Open-Source Document Pipeline • Audited by Ernst & Young LLP',
          bbox: { ymin: 836, xmin: 50, ymax: 865, xmax: 950 },
          page: 1,
          confidence: 0.99
        }
      ],
      tables: [],
      keyValues: [
        { key: 'TOTAL REVENUE', value: '$4,850M (+28.4% YoY)', confidence: 0.99 },
        { key: 'NET INCOME', value: '$915M (+34.1% YoY)', confidence: 0.99 },
        { key: 'DILUTED EPS', value: '$2.48', confidence: 0.98 },
        { key: 'OPERATING MARGIN', value: '23.1%', confidence: 0.97 },
        { key: 'REPORTING PERIOD', value: 'Q4 & FY 2025', confidence: 0.99 }
      ],
      rawMarkdown: `# AURORA CORP FINANCIAL REPORT\n*Q4 & Full Year Consolidated Financial Statement • SEC Form 10-K*\n\n## 1. Executive Financial Highlights\nAurora Corp delivered record quarterly revenue of $4.85B, representing a 28.4% year-over-year increase. Operating income surged to $1.12B driven by cloud infrastructure demand and enterprise software margin expansion.\n\n- **TOTAL REVENUE:** $4,850M (▲ +28.4% YoY)\n- **NET INCOME:** $915M (▲ +34.1% YoY)\n- **DILUTED EPS:** $2.48 vs $1.89 prior\n- **OPERATING MARGIN:** 23.1% (+180 bps)\n\n## 2. Consolidated Statements of Operations (Table 1)\n\n| Financial Metric | Q4 2025 | Q4 2024 | FY 2025 | YoY (%) |\n|---|---|---|---|---|\n| Enterprise Cloud Revenue | $2,840M | $2,100M | $10,420M | +35.2% |\n| Consumer Software & Services | $1,420M | $1,250M | $5,380M | +13.6% |\n| Hardware & AI Accelerators | $590M | $430M | $2,110M | +37.2% |\n| Total Gross Revenue | $4,850M | $3,780M | $17,910M | +28.4% |\n| Cost of Goods & Hosting (COGS) | ($1,455M) | ($1,210M) | ($5,550M) | +20.2% |\n| Net Operating Income | $1,120M | $805M | $4,180M | +39.1% |\n\n## 3. Geographic & Segment Analysis\nNorth America revenue accounted for 54% of global receipts ($2.62B), while APAC demonstrated the highest relative annual growth velocity at 42% YoY following regional data center expansions in Tokyo and Singapore.\n\n### Balance Sheet Snapshot\n\n| Balance Sheet Snapshot (In Millions) | As of Dec 31, 2025 | As of Dec 31, 2024 |\n|---|---|---|\n| Cash, Cash Equivalents & ST Investments | $8,450 | $6,120 |\n| Property, Plant & Equipment (Data Centers) | $14,200 | $11,800 |\n| Total Assets | $28,950 | $23,410 |\n| Long-term Debt Obligations | $4,100 | $4,300 |\n| Total Stockholders' Equity | $19,450 | $15,100 |\n`,
      rawDoclingJson: {},
      previewImageUrl: createSvgDataUrl(financialSvg)
    }
  },
  {
    id: 'sample-academic',
    name: 'Docling_TableFormer_Architecture.pdf',
    category: 'Research Paper',
    description: 'Academic paper layout with multi-column text, LaTeX formulas, benchmark evaluation matrix.',
    thumbnailUrl: createSvgDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1100" width="800" height="1100" style="background:#ffffff; font-family:'Times New Roman', serif;">
      <text x="400" y="80" text-anchor="middle" font-size="22" font-weight="bold">Docling: Fast &amp; Layout-Aware Document Conversion</text>
      <text x="400" y="115" text-anchor="middle" font-size="14" font-style="italic">IBM Research • Deep Search AI Team • arXiv:2408.09869</text>
      
      <rect x="100" y="145" width="600" height="120" fill="#f8fafc" stroke="#cbd5e1" stroke-dasharray="4"/>
      <text x="120" y="170" font-size="13" font-weight="bold">Abstract</text>
      <text x="120" y="195" font-size="11" fill="#334155">We present Docling, a unified toolkit for converting rich document formats (PDF, DOCX, PPTX,</text>
      <text x="120" y="215" font-size="11" fill="#334155">images) into high-fidelity structured formats including Markdown and Docx. By leveraging</text>
      <text x="120" y="235" font-size="11" fill="#334155">TableFormer, Docling accurately extracts complex table hierarchies with sub-second latency.</text>

      <text x="60" y="310" font-size="16" font-weight="bold">1. Introduction &amp; Visual Layout Analysis</text>
      <text x="60" y="335" font-size="12" fill="#1e293b">Modern AI applications (RAG pipelines, LLM fine-tuning) require clean structural representation.</text>
      <text x="60" y="355" font-size="12" fill="#1e293b">Standard OCR engines discard reading order and tabular layout hierarchies.</text>

      <rect x="60" y="400" width="680" height="220" fill="#ffffff" stroke="#0f172a" stroke-width="1.2"/>
      <rect x="60" y="400" width="680" height="30" fill="#0f172a"/>
      <text x="75" y="420" fill="#ffffff" font-size="11" font-weight="bold">Model Architecture</text>
      <text x="240" y="420" fill="#ffffff" font-size="11" font-weight="bold">PubTabNet (Acc %)</text>
      <text x="390" y="420" fill="#ffffff" font-size="11" font-weight="bold">FinTabNet (Acc %)</text>
      <text x="540" y="420" fill="#ffffff" font-size="11" font-weight="bold">Speed (ms/page)</text>
      <text x="660" y="420" fill="#ffffff" font-size="11" font-weight="bold">F1 Score</text>

      <text x="75" y="455" font-size="12" font-weight="bold">Docling (TableFormer)</text>
      <text x="240" y="455" font-size="12">97.8%</text>
      <text x="390" y="455" font-size="12">96.4%</text>
      <text x="540" y="455" font-size="12" fill="#10b981" font-weight="bold">310 ms</text>
      <text x="660" y="455" font-size="12">0.984</text>

      <line x1="60" y1="475" x2="740" y2="475" stroke="#e2e8f0"/>
      <text x="75" y="500" font-size="12">LayoutLMv3 Base</text>
      <text x="240" y="500" font-size="12">94.2%</text>
      <text x="390" y="500" font-size="12">91.8%</text>
      <text x="540" y="500" font-size="12">1,240 ms</text>
      <text x="660" y="500" font-size="12">0.932</text>

      <line x1="60" y1="520" x2="740" y2="520" stroke="#e2e8f0"/>
      <text x="75" y="545" font-size="12">Nougat Transformer</text>
      <text x="240" y="545" font-size="12">95.1%</text>
      <text x="390" y="545" font-size="12">93.0%</text>
      <text x="540" y="545" font-size="12">2,850 ms</text>
      <text x="660" y="545" font-size="12">0.941</text>

      <line x1="60" y1="565" x2="740" y2="565" stroke="#e2e8f0"/>
      <text x="75" y="590" font-size="12">PyTesseract + Rule</text>
      <text x="240" y="590" font-size="12">71.5%</text>
      <text x="390" y="590" font-size="12">64.2%</text>
      <text x="540" y="590" font-size="12">450 ms</text>
      <text x="660" y="590" font-size="12">0.680</text>
    </svg>`),
    data: {
      metadata: {
        filename: 'Docling_TableFormer_Architecture.pdf',
        fileSizeBytes: 891200,
        fileType: 'application/pdf',
        pageCount: 1,
        processingTimeMs: 1480,
        model: 'Docling TableFormer Engine',
        imageDimensions: { width: 800, height: 1100 }
      },
      summary: {
        totalWords: 290,
        totalCharacters: 1950,
        totalHeadings: 3,
        totalParagraphs: 4,
        totalTables: 1,
        totalKeyValues: 3,
        totalImages: 1,
        readingTimeMinutes: 1.2
      },
      elements: [
        {
          id: 'el-acad-1',
          type: 'title',
          level: 1,
          label: 'paper_title',
          text: 'Docling: Fast & Layout-Aware Document Conversion',
          bbox: { ymin: 50, xmin: 50, ymax: 95, xmax: 950 },
          page: 1,
          confidence: 0.99
        },
        {
          id: 'el-acad-2',
          type: 'caption',
          label: 'author_affiliation',
          text: 'IBM Research • Deep Search AI Team • arXiv:2408.09869',
          bbox: { ymin: 96, xmin: 100, ymax: 125, xmax: 900 },
          page: 1,
          confidence: 0.98
        },
        {
          id: 'el-acad-3',
          type: 'heading',
          level: 2,
          label: 'abstract_heading',
          text: 'Abstract',
          bbox: { ymin: 140, xmin: 120, ymax: 165, xmax: 300 },
          page: 1,
          confidence: 0.99
        },
        {
          id: 'el-acad-4',
          type: 'paragraph',
          label: 'abstract_body',
          text: 'We present Docling, a unified toolkit for converting rich document formats (PDF, DOCX, PPTX, images) into high-fidelity structured formats including Markdown and Docx. By leveraging TableFormer, Docling accurately extracts complex table hierarchies with sub-second latency.',
          bbox: { ymin: 170, xmin: 120, ymax: 245, xmax: 880 },
          page: 1,
          confidence: 0.97
        },
        {
          id: 'el-acad-5',
          type: 'heading',
          level: 1,
          label: 'section_heading',
          text: '1. Introduction & Visual Layout Analysis',
          bbox: { ymin: 280, xmin: 60, ymax: 310, xmax: 560 },
          page: 1,
          confidence: 0.99
        },
        {
          id: 'el-acad-6',
          type: 'paragraph',
          label: 'paragraph_body',
          text: 'Modern AI applications (RAG pipelines, LLM fine-tuning) require clean structural representation. Standard OCR engines discard reading order and tabular layout hierarchies, creating hallucination risks in downstream generative models.',
          bbox: { ymin: 315, xmin: 60, ymax: 375, xmax: 940 },
          page: 1,
          confidence: 0.98
        },
        {
          id: 'el-acad-table',
          type: 'table',
          label: 'table_grid',
          bbox: { ymin: 390, xmin: 60, ymax: 610, xmax: 940 },
          page: 1,
          confidence: 0.99,
          tableData: {
            id: 'tbl-benchmark',
            title: 'Table 1: Benchmark Comparison across PubTabNet and FinTabNet datasets',
            columns: ['Model Architecture', 'PubTabNet (Acc %)', 'FinTabNet (Acc %)', 'Speed (ms/page)', 'F1 Score'],
            rows: [
              ['Docling (TableFormer)', '97.8%', '96.4%', '310 ms', '0.984'],
              ['LayoutLMv3 Base', '94.2%', '91.8%', '1,240 ms', '0.932'],
              ['Nougat Transformer', '95.1%', '93.0%', '2,850 ms', '0.941'],
              ['PyTesseract + Rule Engine', '71.5%', '64.2%', '450 ms', '0.680']
            ],
            rowCount: 4,
            colCount: 5,
            bbox: { ymin: 390, xmin: 60, ymax: 610, xmax: 940 },
            page: 1,
            confidence: 0.99,
            markdown: `| Model Architecture | PubTabNet (Acc %) | FinTabNet (Acc %) | Speed (ms/page) | F1 Score |\n|---|---|---|---|---|\n| Docling (TableFormer) | 97.8% | 96.4% | 310 ms | 0.984 |\n| LayoutLMv3 Base | 94.2% | 91.8% | 1,240 ms | 0.932 |\n| Nougat Transformer | 95.1% | 93.0% | 2,850 ms | 0.941 |\n| PyTesseract + Rule Engine | 71.5% | 64.2% | 450 ms | 0.680 |`,
            csv: `Model Architecture,PubTabNet (Acc %),FinTabNet (Acc %),Speed (ms/page),F1 Score\nDocling (TableFormer),97.8%,96.4%,310 ms,0.984\nLayoutLMv3 Base,94.2%,91.8%,1240 ms,0.932\nNougat Transformer,95.1%,93.0%,2850 ms,0.941\nPyTesseract + Rule Engine,71.5%,64.2%,450 ms,0.680`
          }
        }
      ],
      tables: [],
      keyValues: [
        { key: 'PRIMARY REPOSITORY', value: 'github.com/DS4SD/docling', confidence: 0.99 },
        { key: 'LICENSE', value: 'MIT Open Source', confidence: 0.99 },
        { key: 'PYTHON VERSION', value: '3.10 / 3.11', confidence: 0.99 }
      ],
      rawMarkdown: `# Docling: Fast & Layout-Aware Document Conversion\n*IBM Research • Deep Search AI Team • arXiv:2408.09869*\n\n### Abstract\nWe present Docling, a unified toolkit for converting rich document formats into high-fidelity structured formats including Markdown and Docx.\n\n## 1. Introduction & Visual Layout Analysis\nModern AI applications require clean structural representation.\n\n### Benchmark Comparison\n\n| Model Architecture | PubTabNet (Acc %) | FinTabNet (Acc %) | Speed (ms/page) | F1 Score |\n|---|---|---|---|---|\n| Docling (TableFormer) | 97.8% | 96.4% | 310 ms | 0.984 |\n| LayoutLMv3 Base | 94.2% | 91.8% | 1,240 ms | 0.932 |\n| Nougat Transformer | 95.1% | 93.0% | 2,850 ms | 0.941 |\n| PyTesseract + Rule Engine | 71.5% | 64.2% | 450 ms | 0.680 |`,
      rawDoclingJson: {},
      previewImageUrl: createSvgDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1100" width="800" height="1100" style="background:#ffffff; font-family:'Times New Roman', serif;">
        <text x="400" y="80" text-anchor="middle" font-size="22" font-weight="bold">Docling: Fast &amp; Layout-Aware Document Conversion</text>
        <text x="400" y="115" text-anchor="middle" font-size="14" font-style="italic">IBM Research • Deep Search AI Team • arXiv:2408.09869</text>
        <rect x="100" y="145" width="600" height="120" fill="#f8fafc" stroke="#cbd5e1" stroke-dasharray="4"/>
        <text x="120" y="170" font-size="13" font-weight="bold">Abstract</text>
        <text x="120" y="195" font-size="11" fill="#334155">We present Docling, a unified toolkit for converting rich document formats...</text>
        <rect x="60" y="400" width="680" height="220" fill="#ffffff" stroke="#0f172a" stroke-width="1.2"/>
        <rect x="60" y="400" width="680" height="30" fill="#0f172a"/>
        <text x="75" y="420" fill="#ffffff" font-size="11" font-weight="bold">Model Architecture</text>
        <text x="240" y="420" fill="#ffffff" font-size="11" font-weight="bold">PubTabNet</text>
        <text x="390" y="420" fill="#ffffff" font-size="11" font-weight="bold">FinTabNet</text>
        <text x="540" y="420" fill="#ffffff" font-size="11" font-weight="bold">Speed</text>
        <text x="660" y="420" fill="#ffffff" font-size="11" font-weight="bold">F1</text>
      </svg>`)
    }
  }
];

// Ensure tables list contains table items
for (const sample of SAMPLE_DOCUMENTS) {
  sample.data.tables = sample.data.elements
    .filter(e => e.type === 'table' && e.tableData)
    .map(e => e.tableData!);
}
