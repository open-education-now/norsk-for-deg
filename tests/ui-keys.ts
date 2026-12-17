/** Finds every fixed interface text in src/client: arguments of t(), tr(), useDocumentTitle(), translated({...}). */
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const CLIENT = path.resolve(import.meta.dirname, '../src/client');
function files(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === 'local' || e.name === 'i18n' ? [] : files(p);
    return /\.tsx?$/.test(e.name) ? [p] : [];
  });
}
/** Key of an argument: text or template with {0}, {1} … at the places of the expressions. */
function keyOf(n: ts.Node): string | null {
  if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) return n.text;
  if (ts.isTemplateExpression(n)) {
    let s = n.head.text;
    n.templateSpans.forEach((sp, i) => (s += `{${i}}${sp.literal.text}`));
    return s;
  }
  return null;
}
/** Is the place only reached in the other course? (`course().id === 'de' ? … : …`) */
function branch(n: ts.Node): 'de' | 'no' | null {
  for (let c: ts.Node = n; c.parent; c = c.parent) {
    const p = c.parent;
    if (ts.isConditionalExpression(p) && /^(course\(\)\.id === 'de'|de|DE)$/.test(p.condition.getText())) {
      if (p.whenTrue === c) return 'de';
      if (p.whenFalse === c) return 'no';
    }
  }
  return null;
}

/** Interface text → file. `course` leaves out texts that only the other course shows. */
export function usedKeys(course?: 'de' | 'no'): Map<string, string> {
  const keys = new Map<string, string>();
  for (const file of files(CLIENT)) {
    const src = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    const visit = (n: ts.Node): void => {
      if (ts.isCallExpression(n) && ts.isIdentifier(n.expression)) {
        const name = n.expression.text;
        const arg = n.arguments[0];
        const add = (a: ts.Node): void => {
          const k = keyOf(a)?.trim();
          const b = branch(a);
          if (k && /[A-Za-zÄÖÜäöüß]/.test(k) && (!course || !b || b === course)) keys.set(k, path.relative(CLIENT, file));
        };
        if (arg && (name === 't' || name === 'tr' || name === 'useDocumentTitle')) {
          add(arg);
          if (ts.isConditionalExpression(arg)) [arg.whenTrue, arg.whenFalse].forEach(add);
          if (ts.isBinaryExpression(arg) && arg.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken) add(arg.right);
        }
        if (arg && name === 'translated' && ts.isObjectLiteralExpression(arg)) {
          for (const p of arg.properties) if (ts.isPropertyAssignment(p)) add(p.initializer);
        }
      }
      ts.forEachChild(n, visit);
    };
    visit(src);
  }
  return keys;
}
