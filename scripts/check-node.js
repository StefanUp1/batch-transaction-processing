const [major] = process.versions.node.split(".").map(Number);

if (major !== 24) {
  console.error(
    `\n❌ Node.js 24.x (Active LTS) is required (found v${process.versions.node}).\n` +
      `   Run: nvm use   (reads .nvmrc)\n`,
  );
  process.exit(1);
}
