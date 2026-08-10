/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
/* eslint-disable @typescript-eslint/no-var-requires */
const { execSync, exec } = require('child_process');
const fs = require('fs');

const templateFile = './scripts/templates/header-template.txt';
const allowedExtensions = ['js', 'ts', 'jsx', 'tsx'];

const currentDate = new Date();
const currentYear = currentDate.getFullYear();

const headerTemplate = fs.readFileSync(templateFile, 'utf8').trim();
const header = headerTemplate.replace(/{{year}}/g, currentYear);
const regex = /\bCopyright \(c\) \d{4}\b/;

exec('git diff --cached --name-only --diff-filter=ACMRT', (_error, stdout, _stderr) => {
  const modifiedFiles = stdout.trim().split(/\r?\n/);
  modifiedFiles.forEach((file) => {
    const extension = getFileExtension(file);

    if (allowedExtensions.includes(extension)) {
      const content = fs.readFileSync(file, 'utf8');
      const hasHeader = regex.test(content);
      const lineEnding = getLineEnding(content);

      if (!hasHeader) {
        fs.writeFileSync(file, `${header}${lineEnding}${content}`);
        execSync(`git add ${file}`);
      }
    }
  });
});

function getFileExtension(file) {
  const parts = file.split('.');
  return parts[parts.length - 1];
}

function getLineEnding(content) {
  return content.indexOf('\r\n') === -1 ? '\n' : '\r\n';
}
