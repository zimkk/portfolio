import React, { useState } from 'react';
import { PrismLight as SyntaxHighlighter } from 'react-syntax-highlighter';
import oneDarkBase from 'react-syntax-highlighter/dist/esm/styles/prism/one-dark';
import bash from 'react-syntax-highlighter/dist/esm/languages/prism/bash';
import c from 'react-syntax-highlighter/dist/esm/languages/prism/c';
import diff from 'react-syntax-highlighter/dist/esm/languages/prism/diff';
import docker from 'react-syntax-highlighter/dist/esm/languages/prism/docker';
import http from 'react-syntax-highlighter/dist/esm/languages/prism/http';
import ini from 'react-syntax-highlighter/dist/esm/languages/prism/ini';
import javascript from 'react-syntax-highlighter/dist/esm/languages/prism/javascript';
import json from 'react-syntax-highlighter/dist/esm/languages/prism/json';
import jsx from 'react-syntax-highlighter/dist/esm/languages/prism/jsx';
import markdown from 'react-syntax-highlighter/dist/esm/languages/prism/markdown';
import markup from 'react-syntax-highlighter/dist/esm/languages/prism/markup';
import python from 'react-syntax-highlighter/dist/esm/languages/prism/python';
import rego from 'react-syntax-highlighter/dist/esm/languages/prism/rego';
import sql from 'react-syntax-highlighter/dist/esm/languages/prism/sql';
import toml from 'react-syntax-highlighter/dist/esm/languages/prism/toml';
import tsx from 'react-syntax-highlighter/dist/esm/languages/prism/tsx';
import typescript from 'react-syntax-highlighter/dist/esm/languages/prism/typescript';
import yaml from 'react-syntax-highlighter/dist/esm/languages/prism/yaml';

// One Dark with its two low-contrast colours lifted to WCAG AA on the block background (#282c34):
// comment grey (2.3:1), reds (3.0 to 4.4:1) and line-number grey (2.7:1).
const LIFT: Record<string, string> = {
  'hsl(220, 10%, 40%)': '#9198A3', // comments
  'hsl(355, 65%, 65%)': '#EF7A83', // properties, tags, deleted lines
  'hsl(5, 48%, 51%)': '#EF7A83', // template-string punctuation
  'hsl(220, 14%, 45%)': '#9198A3', // line numbers
  'hsl(220, 9%, 55%)': '#9198A3',
};
const oneDark = Object.fromEntries(
  Object.entries(oneDarkBase).map(([selector, style]) => [
    selector,
    Object.fromEntries(Object.entries(style as Record<string, string>).map(([prop, value]) => [prop, typeof value === 'string' && LIFT[value.toLowerCase()] ? LIFT[value.toLowerCase()] : value])),
  ]),
) as typeof oneDarkBase;

// Only the grammars the field notes use; the full Prism build ships every language.
const LANGUAGES = { bash, c, diff, docker, http, ini, javascript, json, jsx, markdown, markup, python, rego, sql, toml, tsx, typescript, yaml };
Object.entries(LANGUAGES).forEach(([name, grammar]) => SyntaxHighlighter.registerLanguage(name, grammar));
const ALIASES: Record<string, string> = {
  ts: 'typescript', js: 'javascript', md: 'markdown', html: 'markup', xml: 'markup', svg: 'markup',
  dockerfile: 'docker', sh: 'bash', shell: 'bash', zsh: 'bash', console: 'bash', yml: 'yaml', py: 'python',
};

interface CodeBlockProps {
  className?: string;
  children?: React.ReactNode;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({ className, children }) => {
  const [copied, setCopied] = useState(false);
  const [showLineNumbers, setShowLineNumbers] = useState(false);

  const rawString = String(children || '').replace(/\n$/, '');
  const match = /language-([^\s]+)/.exec(className || '');
  
  let language = match ? match[1].toLowerCase() : 'text';
  let title = '';

  // Extract title if formatted as language:filename (e.g., ts:src/index.ts or python:model.py)
  if (language.includes(':')) {
    const parts = language.split(':');
    language = parts[0];
    title = parts.slice(1).join(':');
  }

  const grammar = ALIASES[language] || language;

  const handleCopy = () => {
    navigator.clipboard.writeText(rawString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="code">
      <div className="code-bar">
        <span>{title || language}</span>
        <button type="button" onClick={() => setShowLineNumbers((value) => !value)} aria-pressed={showLineNumbers}>Line numbers</button>
        <button type="button" onClick={handleCopy}>{copied ? 'Copied' : 'Copy'}</button>
      </div>
      <SyntaxHighlighter
        language={grammar in LANGUAGES ? grammar : 'text'}
        style={oneDark}
        showLineNumbers={showLineNumbers}
        lineNumberStyle={{
          minWidth: '2.5em',
          paddingRight: '1em',
          color: '#9198A3',
          userSelect: 'none',
        }}
        customStyle={{
          margin: 0,
          padding: '1.25rem 1rem',
          background: 'transparent',
          fontSize: '0.85rem',
          lineHeight: '1.65',
        }}
        wrapLongLines={false}
        // Wide snippets scroll sideways; keyboard users need to be able to focus them to scroll.
        tabIndex={0}
        aria-label={`${title || language} code`}
      >
        {rawString}
      </SyntaxHighlighter>
    </div>
  );
};

export default CodeBlock;
