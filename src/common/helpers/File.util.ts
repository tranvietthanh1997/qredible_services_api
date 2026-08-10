/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Logger } from '@nestjs/common';
import * as crypto from 'crypto';
import * as fs from 'fs';
import * as read from 'fs-readdir-recursive';
import * as https from 'https';
import * as path from 'path';
import { v4 as uuid } from 'uuid';

export class FileUtil {
  static readonly logger = new Logger(FileUtil.name);

  static readonly ZIP_MINETYPE = 'application/zip';
  static readonly X_ZIP_MINETYPE = 'application/x-zip-compressed';
  static readonly XLSX_MINETYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  static readonly XLS_MINETYPE = 'application/vnd.ms-excel';
  static readonly ZIP_EXTENSION = 'zip';
  static readonly CSV_EXTENSION = 'csv';
  static readonly PDF_EXTENSION = 'pdf';
  static readonly USER_AGENT =
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/101.0.4951.64 Safari/537.36';

  static getFileExtension(fileName: string): string {
    if (fileName) {
      return fileName.split('.').pop();
    }
    return null;
  }

  static getBasename(filePath: string): string {
    return path.basename(filePath);
  }

  static getBasenameWithoutExt(filePath: string): string {
    return path.parse(filePath).name;
  }

  static deleteFileOrDir(dirPath: string): void {
    fs.rmSync(dirPath, { recursive: true, force: true });
  }

  static async getFilesInFolder(path: string): Promise<string[]> {
    const result: string[] = [];
    const files: string[] = await read(path);
    for (const file of files) {
      const fullPath = `${path}/${file}`;
      result.push(fullPath);
    }
    return result;
  }

  static async downloadFile(url: string, saveFolderPath: string): Promise<string> {
    return new Promise((resolve, reject) => {
      this.logger.debug(`Start downloading file [url=${url}]`);
      https
        .get(url, { headers: { 'User-Agent': FileUtil.USER_AGENT } }, (response) => {
          try {
            const header = response.headers['content-disposition'];
            let filename: string = null;
            if (header) {
              filename = header.match(/filename\*?=([^']*'')?([^;]*)/)[2];
              filename = filename.replace(/\"/g, '');
            }
            if (!filename) {
              filename = uuid();
            }
            const filePath = path.join(saveFolderPath, filename);
            // chunk received from the server
            response.on('data', (chunk) => {
              try {
                fs.appendFileSync(filePath, chunk);
              } catch (error) {
                this.logger.error(`Failed to write file [filePath=${filePath}]. ${error.stack ?? error.message}`);
              }
            });

            // last chunk received
            response.on('end', () => {
              this.logger.debug(`Finished downloading file [url=${url}, filePath=${filePath}]`);
              resolve(filePath);
            });
          } catch (err) {
            reject(err);
          }
        })
        .on('error', (err) => {
          reject(new Error(err.message));
        });
    });
  }

  static createMd5Hash(fileBuffer: Buffer): string {
    return crypto.createHash('md5').update(fileBuffer).digest('hex');
  }
}
