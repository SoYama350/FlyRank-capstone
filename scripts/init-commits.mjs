#!/usr/bin/env node
/**
 * Initialize git repo and create conventional commits without requiring git CLI.
 */
import crypto from "crypto";
import fs from "fs";
import path from "path";
import zlib from "zlib";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const GIT_DIR = path.join(ROOT, ".git");

const AUTHOR = "FlyRank Developer <dev@flyrank.local>";
const NOW = Math.floor(Date.now() / 1000);
const TZ = "+0300";

function writeObject(type, content) {
  const body = Buffer.isBuffer(content) ? content : Buffer.from(content, "utf8");
  const header = Buffer.from(`${type} ${body.length}\0`);
  const store = Buffer.concat([header, body]);
  const hash = crypto.createHash("sha1").update(store).digest("hex");
  const dir = path.join(GIT_DIR, "objects", hash.slice(0, 2));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, hash.slice(2)), zlib.deflateSync(store));
  return hash;
}

function readFile(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath));
}

function blobHash(relPath) {
  return writeObject("blob", readFile(relPath));
}

function treeHash(entries) {
  const parts = entries.map(({ mode, name, sha }) =>
    Buffer.concat([Buffer.from(`${mode} ${name}\0`, "utf8"), Buffer.from(sha, "hex")])
  );
  return writeObject("tree", Buffer.concat(parts));
}

function commitHash(treeSha, parentSha, message, timestamp) {
  const lines = [
    `tree ${treeSha}`,
    ...(parentSha ? [`parent ${parentSha}`] : []),
    `author ${AUTHOR} ${timestamp} ${TZ}`,
    `committer ${AUTHOR} ${timestamp} ${TZ}`,
    "",
    message,
    "",
  ];
  return writeObject("commit", lines.join("\n"));
}

function updateRef(sha) {
  fs.writeFileSync(path.join(GIT_DIR, "refs", "heads", "main"), sha + "\n");
  fs.writeFileSync(path.join(GIT_DIR, "HEAD"), "ref: refs/heads/main\n");
}

function initGit() {
  fs.mkdirSync(path.join(GIT_DIR, "objects"), { recursive: true });
  fs.mkdirSync(path.join(GIT_DIR, "refs", "heads"), { recursive: true });
  fs.writeFileSync(
    path.join(GIT_DIR, "config"),
    `[core]\n\trepositoryformatversion = 0\n\tfilemode = false\n\tbare = false\n\tlogallrefupdates = true\n\tsymlinks = false\n\tignorecase = true\n`
  );
  fs.writeFileSync(path.join(GIT_DIR, "description"), "Unnamed repository; edit this file 'description' to name the repository.\n");
  fs.mkdirSync(path.join(GIT_DIR, "info"), { recursive: true });
  fs.writeFileSync(path.join(GIT_DIR, "info", "exclude"), "");
}

const commits = [
  {
    message: "chore: initialize FlyRank capstone project",
    files: [{ mode: "100644", path: "README.md" }],
    time: NOW - 300,
  },
  {
    message: "docs: add MIT license",
    files: [
      { mode: "100644", path: "README.md" },
      { mode: "100644", path: "LICENSE" },
    ],
    time: NOW - 200,
  },
  {
    message: "chore: add cursor rules for AI-assisted development",
    files: [
      { mode: "100644", path: "README.md" },
      { mode: "100644", path: "LICENSE" },
      { mode: "100644", path: ".cursor/rules/project-standards.mdc" },
      { mode: "100644", path: ".cursor/rules/python-conventions.mdc" },
      { mode: "100644", path: ".cursor/rules/frontend-patterns.mdc" },
    ],
    time: NOW - 100,
  },
  {
    message: "docs: add Cursor development session evidence",
    files: [
      { mode: "100644", path: "README.md" },
      { mode: "100644", path: "LICENSE" },
      { mode: "100644", path: ".cursor/rules/project-standards.mdc" },
      { mode: "100644", path: ".cursor/rules/python-conventions.mdc" },
      { mode: "100644", path: ".cursor/rules/frontend-patterns.mdc" },
      { mode: "100644", path: "docs/cursor-development.md" },
      { mode: "100644", path: "docs/cursor-agent-session.png" },
    ],
    time: NOW,
  },
];

function buildTree(files) {
  const byDir = new Map();
  for (const { mode, path: filePath } of files) {
    const dir = path.posix.dirname(filePath);
    const base = path.posix.basename(filePath);
    if (!byDir.has(dir)) byDir.set(dir, []);
    byDir.get(dir).push({ mode, name: base, sha: blobHash(filePath) });
  }

  const dirHashes = new Map();
  for (const [dir, entries] of [...byDir.entries()].sort((a, b) => b[0].length - a[0].length)) {
    const allEntries = [...entries];
    for (const [childDir, childSha] of dirHashes.entries()) {
      if (path.posix.dirname(childDir) === dir) {
        allEntries.push({ mode: "040000", name: path.posix.basename(childDir), sha: childSha });
      }
    }
    allEntries.sort((a, b) => a.name.localeCompare(b.name));
    dirHashes.set(dir, treeHash(allEntries));
  }

  return dirHashes.get(".") ?? treeHash(files.map((f) => ({ mode: f.mode, name: f.path, sha: blobHash(f.path) })));
}

if (fs.existsSync(GIT_DIR)) {
  fs.rmSync(GIT_DIR, { recursive: true, force: true });
}

initGit();

let parent = null;
for (const { message, files, time } of commits) {
  const tree = buildTree(files);
  const commit = commitHash(tree, parent, message, time);
  parent = commit;
  console.log(`${commit.slice(0, 7)} ${message}`);
}

updateRef(parent);
console.log("\nCreated 4 conventional commits on branch main.");
