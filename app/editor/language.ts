import type * as Monaco from "monaco-editor/esm/vs/editor/editor.api.js";
import { guide, rv, rvNames, language, arm, armRegs } from "../target";
import { names } from "../../engine/types";
export const instructions =
  arm || rv
    ? Object.keys(guide)
    : "mov lea movzx movsx add sub mul imul div idiv inc dec cmp test jmp je jne jg jl ja jb push pop call ret xor and or not neg shl shr sar nop syscall jge jle jbe jae jz jnz movsxd cqo cdq xchg rep movsb loop".split(
        " ",
      );
export function setup(m: typeof Monaco) {
  m.languages.register({ id: language, extensions: [".asm"] });
  m.languages.registerHoverProvider(language, {
    provideHover(model, pos) {
      const l = guide[model.getWordAtPosition(pos)?.word.toLowerCase() || ""];
      if (l)
        return {
          contents: [
            { value: "**" + l.name.toUpperCase() + "** " + l.forms },
            { value: l.purpose },
            { value: rv ? "" : "Flags · " + l.flags },
            { value: "\x60" + l.example + "\x60" },
            { value: l.mistake },
          ],
        };
    },
  });
  const registers = arm
    ? [
        ...armRegs.map((n) => n.toLowerCase()),
        "lr",
        "fp",
        "xzr",
        "wzr",
        ...Array.from({ length: 31 }, (_, i) => "w" + i),
      ]
    : rv
      ? [
          ...rvNames.map((n) => n.toLowerCase()),
          "fp",
          ...rvNames.map((_, i) => "x" + i),
        ]
      : [
          ...names.map((n) => n.toLowerCase()),
          ..."eax ebx ecx edx edi esi esp ebp ax bx cx dx ah bh ch dh al bl cl dl si di sp bp sil dil bpl spl".split(
            " ",
          ),
        ];
  m.languages.setMonarchTokensProvider(language, {
    ignoreCase: true,
    keywords: instructions,
    registers,
    directives: arm
      ? ".text .global .globl .ascii .asciz .byte .word .short .long".split(" ")
      : rv
        ? ".text .data .globl .global .word .dword .byte .ascii .asciz .string .align .space .eqv .half .macro .end_macro".split(
            " ",
          )
        : "bits section segment default global rel db dw dd dq resb resw resd resq equ byte word dword qword times org align".split(
            " ",
          ),
    tokenizer: {
      root: [
        [arm ? /(@|\/\/|;).*/ : rv ? /#.*/ : /;.*/, "comment"],
        [/%\w+/, "directive"],
        [/[\w.$]+(?=:)/, "label"],
        [/"[^"]*"|'[^']*'|`[^`]*`/, "string"],
        [/\b(?:0x[\da-f]+|[\da-f]+h|\d+)\b/, "number"],
        [rv ? /f[ast]?\d+\b/ : /r(?:[89]|1[0-5])[dwb]?\b/, "register"],
        [
          /[\w.$]+/,
          {
            cases: {
              "@keywords": "keyword",
              "@registers": "register",
              "@directives": "directive",
              "@default": "identifier",
            },
          },
        ],
        [/[()[\]]/, "@brackets"],
      ],
    },
  });
  m.languages.setLanguageConfiguration(language, {
    comments: { lineComment: arm ? "//" : rv ? "#" : ";" },
    brackets: [
      ["[", "]"],
      ["(", ")"],
    ],
    autoClosingPairs: [
      { open: "[", close: "]" },
      { open: "(", close: ")" },
    ],
  });
  for (const light of [false, true]) {
    const tokens = [
      "keyword",
      "register",
      "directive",
      "number",
      "label",
      "string",
      "comment",
      "identifier",
    ];
    const colors = light
      ? [
          "7042a0",
          "165d99",
          "974171",
          "a04f11",
          "166944",
          "31734d",
          "667588",
          "273141",
        ]
      : [
          "c5a0ef",
          "89bff1",
          "da96bf",
          "efbd78",
          "83d2b3",
          "a6d093",
          "819080",
          "dce1ec",
        ];
    m.editor.defineTheme(light ? "zrLight" : "zrDark", {
      base: light ? "vs" : "vs-dark",
      inherit: true,
      rules: tokens.map((token, i) => ({ token, foreground: colors[i]! })),
      colors: {
        "editor.background": light ? "#ffffff" : "#141619",
        "editorLineNumber.foreground": light ? "#86929f" : "#626b79",
        "editorLineNumber.activeForeground": light ? "#243440" : "#d9dee7",
        "editor.lineHighlightBackground": light ? "#f4f6f9" : "#1c1f24",
        "editorCursor.foreground": light ? "#18674e" : "#93cdb3",
      },
    });
  }
  m.languages.registerCompletionItemProvider(language, {
    provideCompletionItems(model, pos) {
      const w = model.getWordUntilPosition(pos);
      return {
        suggestions: [...instructions, ...registers].map((label) => ({
          label,
          insertText: label,
          kind: instructions.includes(label)
            ? m.languages.CompletionItemKind.Keyword
            : m.languages.CompletionItemKind.Variable,
          range: new m.Range(
            pos.lineNumber,
            w.startColumn,
            pos.lineNumber,
            w.endColumn,
          ),
        })),
      };
    },
  });
}
