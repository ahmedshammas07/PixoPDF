import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

type Tool = LazyExoticComponent<ComponentType>;

/**
 * HOW TO ADD A NEW TOOL
 * 1. Add its description to src/data/toolsMeta.json (name, slug, texts, status "live").
 * 2. Write its screen in src/toolui/ and its processing code in src/tools/.
 * 3. Register the screen here using the same slug. The page, menu, sitemap and search pick it up automatically.
 * Heavy code is loaded only when a visitor opens that tool (lazy loading).
 */
export const toolComponents: Record<string, Tool> = {
  'pdf-to-jpg': lazy(() => import('../toolui/PdfToImageTool').then((m) => ({ default: m.PdfToJpg }))),
  'pdf-to-png': lazy(() => import('../toolui/PdfToImageTool').then((m) => ({ default: m.PdfToPng }))),
  'jpg-to-pdf': lazy(() => import('../toolui/JpgToPdfTool')),
  'merge-pdf': lazy(() => import('../toolui/MergeTool')),
  'split-pdf': lazy(() => import('../toolui/SplitTool')),
  'extract-pdf-pages': lazy(() => import('../toolui/PageEditorTool').then((m) => ({ default: m.ExtractTool }))),
  'rotate-pdf': lazy(() => import('../toolui/PageEditorTool').then((m) => ({ default: m.RotateTool }))),
  'reorder-pdf': lazy(() => import('../toolui/PageEditorTool').then((m) => ({ default: m.ReorderTool }))),
  'compress-pdf': lazy(() => import('../toolui/CompressPdfTool')),
  'unlock-pdf': lazy(() => import('../toolui/UnlockTool')),
  'protect-pdf': lazy(() => import('../toolui/ComingSoon')),
  'image-compressor': lazy(() => import('../toolui/ImageBatchTool').then((m) => ({ default: m.ImageCompressTool }))),
  'image-resizer': lazy(() => import('../toolui/ImageBatchTool').then((m) => ({ default: m.ImageResizeTool }))),
  'qr-code-generator': lazy(() => import('../toolui/QrTool')),
};
