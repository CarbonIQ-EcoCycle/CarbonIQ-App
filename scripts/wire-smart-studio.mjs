import fs from "node:fs";
import path from "node:path";

const pagePath = path.join(process.cwd(), "src", "app", "page.tsx");
if (!fs.existsSync(pagePath)) {
  console.error("ERROR: Could not find src/app/page.tsx");
  process.exit(1);
}

let src = fs.readFileSync(pagePath, "utf8");
const alreadyImported = src.includes("SmartActionStudio");

if (!alreadyImported) {
  const usesAtAlias = src.includes("@/components/");
  const importLine = usesAtAlias
    ? 'import SmartActionStudio from "@/components/SmartActionStudio";'
    : 'import SmartActionStudio from "../components/SmartActionStudio";';

  const importMatches = [...src.matchAll(/^import\s.+;?\s*$/gm)];
  if (importMatches.length > 0) {
    const last = importMatches[importMatches.length - 1];
    const insertPos = last.index + last[0].length;
    src = src.slice(0, insertPos) + "\n" + importLine + src.slice(insertPos);
  } else {
    src = importLine + "\n" + src;
  }
}

if (!src.includes("<SmartActionStudio")) {
  if (src.includes("</main>")) {
    src = src.replace("</main>", "      <SmartActionStudio />\n      </main>");
  } else {
    const lastDiv = src.lastIndexOf("</div>");
    if (lastDiv === -1) {
      console.error("ERROR: Could not find </main> or closing </div> in src/app/page.tsx");
      process.exit(1);
    }
    src = src.slice(0, lastDiv) + "      <SmartActionStudio />\n    " + src.slice(lastDiv);
  }
}

fs.writeFileSync(pagePath, src, "utf8");
console.log("Wired SmartActionStudio cleanly into src/app/page.tsx");