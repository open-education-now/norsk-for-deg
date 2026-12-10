#!/usr/bin/env node
// TEST DOUBLE for Piper: reads a JSON line from stdin, writes a short WAV file.
// Logs calls in calls.jsonl next to the model. Models with „kaputt“ (broken) in their name fail.
import fs from 'node:fs';
import path from 'node:path';
const args = process.argv.slice(2);
const get = (k) => args[args.indexOf(k) + 1];
const model = get('--model');
const out = get('--output_file');
let input = '';
process.stdin.on('data', (d) => (input += d));
process.stdin.on('end', () => {
  fs.appendFileSync(path.join(path.dirname(model), 'calls.jsonl'), JSON.stringify({ args, input }) + '\n');
  if (model.includes('kaputt')) {
    process.stderr.write('[piper] [error] kaputt\n');
    process.exit(1);
  }
  const text = JSON.parse(input).text;
  const samples = 2205 + text.length * 10;
  const data = Buffer.alloc(samples * 2);
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8); h.write('fmt ', 12);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(22050, 24);
  h.writeUInt32LE(44100, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(data.length, 40);
  fs.writeFileSync(out, Buffer.concat([h, data]));
});
