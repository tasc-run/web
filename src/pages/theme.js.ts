import { stripTypeScriptTypes } from 'node:module';
import source from '../theme.ts?raw';

// Keep a synchronous, same-origin script in the head so the palette is ready before CSS.
export function GET() {
  return new Response(stripTypeScriptTypes(source), {
    headers: { 'Content-Type': 'text/javascript; charset=utf-8' },
  });
}
