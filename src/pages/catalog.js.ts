import { stripTypeScriptTypes } from 'node:module';
import source from '../components/catalog.ts?raw';

export function GET() {
  return new Response(stripTypeScriptTypes(source), {
    headers: { 'Content-Type': 'text/javascript; charset=utf-8' },
  });
}
