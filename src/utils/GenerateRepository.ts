/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import * as fs from 'fs';
import * as path from 'path';

function generateRepositories(inputFolder: string, outputFolder: string): void {
  const repositoryTemplatePath = path.join(__dirname, 'repository_template.txt');
  const repositoryTemplate = fs.readFileSync(repositoryTemplatePath, 'utf-8');

  fs.readdir(inputFolder, (err, files) => {
    if (err) {
      console.error(`Error reading input folder: ${err}`);
      return;
    }

    const entityFiles = files.filter((file) => file.endsWith('.entity.ts'));

    entityFiles.forEach((entityFile) => {
      const entityFilePath = path.join(inputFolder, entityFile);
      const entityFileName = path.basename(entityFilePath, '.entity.ts');
      if (entityFileName === 'Abstract') {
        return;
      }
      const repositoryFileName = entityFileName + '.repository';

      const repositoryFilePath = path.join(outputFolder, `${repositoryFileName}.ts`);
      if (fs.existsSync(repositoryFilePath)) {
        console.log(`Repository already exists for ${entityFileName}. Skipping...`);
        return;
      }

      const entityClassName = entityFileName.charAt(0).toUpperCase() + entityFileName.slice(1);
      const repositoryClassName = entityClassName + 'Repository';
      const repositoryContent = repositoryTemplate
        .replace(/<ENTITY_NAME>/g, entityClassName)
        .replace(/<REPOSITORY_NAME>/g, repositoryClassName)
        .replace(/<ENTITY_FILE_NAME>/g, entityFileName);

      fs.mkdirSync(outputFolder, { recursive: true });
      const outputPath = path.join(outputFolder, `${repositoryFileName}.ts`);

      fs.writeFileSync(outputPath, repositoryContent);

      console.log(`Repository generated for ${entityFileName} at: ${outputPath}`);
    });
  });
}

generateRepositories('src/common/entities', 'src/common/repositories');
