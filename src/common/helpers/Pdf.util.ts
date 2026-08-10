/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Logger } from '@nestjs/common';
import { exec } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import { EncryptedPDFError, ParseSpeeds, PDFDocument } from 'pdf-lib';
import { v4 as uuid } from 'uuid';

import { FileUtil } from './File.util';
import { ConfigManager } from '~config/ConfigManager';

export default class PdfUtil {
  private static readonly logger = new Logger(PdfUtil.name);

  /**
   * @param inputFile - input file path
   * @param outputDir - output dir path
   * @param config - any OCR options and control parameters
   */
  static async reprint(inputFile: string, outputFile: string, debug = true): Promise<void> {
    const reprintCommand = PdfUtil.buildReprintCommand(inputFile, outputFile);
    if (debug) {
      this.logger.debug('Reprint command: ', reprintCommand);
    }

    return new Promise<void>((resolve, reject) => {
      exec(
        reprintCommand,
        {
          maxBuffer: 5 * 1024 * 1024
        },
        (error, _stdout, stderr) => {
          if (debug) {
            this.logger.debug(stderr);
          }
          if (error) {
            reject(error);
          }
          if (stderr) {
            reject(stderr);
          }
          resolve();
        }
      );
    });
  }

  private static buildReprintCommand(inputFile: string, outputFile: string): string {
    const options: string[] = [];
    options.push(`-sDEVICE=pdfwrite`);
    options.push(`-dCompatibilityLevel=1.5`);
    options.push(`-dPDFSETTINGS=/printer`);
    options.push(`-dNOPAUSE`);
    options.push(`-dQUIET`);
    options.push(`-dBATCH`);
    options.push(`-sOutputFile="${outputFile}"`);

    const command = ['gs', ...options, `"${inputFile}"`].join(' ');

    return command;
  }

  static async isValidPdf(pdfBuffer: Buffer): Promise<boolean> {
    try {
      await PDFDocument.load(pdfBuffer, {
        updateMetadata: false,
        parseSpeed: ParseSpeeds.Fastest
      });
      return true;
    } catch (error) {
      if (error.stack.includes(EncryptedPDFError.name)) {
        this.logger.log('File is password protected. Please remove it and retry.');
      } else {
        this.logger.log('PDF file is invalid or corrupted');
      }
      return false;
    }
  }

  static async loadPdf(filePath: string): Promise<PDFDocument> {
    const tempDir = `${ConfigManager.getTempDir()}${path.sep}${uuid()}`;
    fs.mkdirSync(tempDir, { recursive: true });
    try {
      let buffer = fs.readFileSync(filePath);
      let isValid = await PdfUtil.isValidPdf(buffer);
      if (!isValid) {
        const fileName = FileUtil.getBasenameWithoutExt(filePath);
        const reprintFile = `${tempDir}${path.sep}${fileName}_reprint.pdf`;
        await PdfUtil.reprint(filePath, reprintFile);
        buffer = fs.readFileSync(reprintFile);
        isValid = await PdfUtil.isValidPdf(buffer);
        if (!isValid) {
          throw new Error('Cannot read pdf file');
        }
      }
      return PDFDocument.load(buffer);
    } catch (error) {
      throw new Error(`Failed to load PDF Document: ${error.message}`);
    } finally {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  }
}
