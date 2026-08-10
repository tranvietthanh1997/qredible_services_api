/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import * as AdmZip from 'adm-zip';
import * as fs from 'fs';

export class ZipUtil {
  static async unzip(zipFile: string | Buffer, dest: string): Promise<void> {
    try {
      const zip = new AdmZip(zipFile);
      zip.extractAllTo(dest, true);
    } catch (error) {
      throw error;
    }
  }

  static zip(zipDir: string, outputFile: string): void {
    try {
      if (!fs.existsSync(zipDir)) {
        throw new Error(`Zip dir doesn't existed [dir='${zipDir}]`);
      }
      const zip = new AdmZip();
      zip.addLocalFolder(`${zipDir}`);

      zip.writeZip(outputFile);
    } catch (error) {
      throw error;
    }
  }
}
