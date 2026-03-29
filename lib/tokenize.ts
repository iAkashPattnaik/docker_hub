import { instructions } from "./data";

export type TokenType =
  | "keyword"
  | "flag"
  | "string"
  | "comment"
  | "path"
  | "plain";

export interface Token {
  type: TokenType;
  value: string;
  instructionId?: string; // only for 'keyword' tokens (links to DATA.json)
}

export function tokenizeLine(line: string): Token[] {
  const tokens: Token[] = [];

  if (line.trim().startsWith("#")) {
    return [{ type: "comment", value: line }];
  }

  // Simple split by whitespace, preserving whitespace spaces between words
  // A regex can split by words and whitespace
  const parts = line.split(/(\s+)/);

  let isFirstWord = true;

  for (const part of parts) {
    if (part.trim() === "") {
      tokens.push({ type: "plain", value: part });
      continue;
    }

    if (isFirstWord) {
      // Check if it's an instruction keyword
      const keywordObj = instructions.find(
        (i) => i.name === part.toUpperCase(),
      );
      if (keywordObj) {
        tokens.push({
          type: "keyword",
          value: part,
          instructionId: keywordObj.id,
        });
        isFirstWord = false;
        continue;
      }
      isFirstWord = false;
    }

    if (part.startsWith("--")) {
      tokens.push({ type: "flag", value: part });
    } else if (part.startsWith("/") || part.startsWith("./")) {
      tokens.push({ type: "path", value: part });
    } else if (part.startsWith('"') || part.startsWith("'")) {
      tokens.push({ type: "string", value: part });
    } else if (part.endsWith('"') || part.endsWith("'")) {
      // Very naive trailing string quote catching, ideally we should properly tokenize strings
      tokens.push({ type: "string", value: part });
    } else {
      tokens.push({ type: "plain", value: part });
    }
  }

  // For consecutive strings or simple string values without spaces inside, this is fine
  // A perfect tokenizer would handle spaces inside quotes properly.
  // We'll refine it slightly to handle quoted strings containing spaces:
  const refinedTokens: Token[] = [];
  let inString = false;
  let stringBuffer = "";

  for (const token of tokens) {
    if (inString) {
      stringBuffer += token.value;
      if (token.value.includes('"') || token.value.includes("'")) {
        inString = false;
        refinedTokens.push({ type: "string", value: stringBuffer });
        stringBuffer = "";
      }
    } else {
      if (
        (token.value.startsWith('"') &&
          !token.value.endsWith('"') &&
          token.value.length > 1) ||
        (token.value.startsWith("'") &&
          !token.value.endsWith("'") &&
          token.value.length > 1) ||
        token.value === '"' ||
        token.value === "'"
      ) {
        inString = true;
        stringBuffer = token.value;
      } else {
        refinedTokens.push(token);
      }
    }
  }

  if (inString) {
    refinedTokens.push({ type: "string", value: stringBuffer });
  }

  return refinedTokens;
}
