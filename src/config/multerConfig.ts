/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { HttpException, HttpStatus } from '@nestjs/common';
import { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import { existsSync, mkdirSync } from 'fs';
import { diskStorage } from 'multer';
import { extname, sep } from 'path';
import { v4 as uuid } from 'uuid';

import { ConfigManager } from './ConfigManager';
import { FixedValueConstant } from '~common/constants/FixedValue.constant';

// Multer configuration
export const multerConfig = {
  dest: ConfigManager.getTempDir()
};

// Multer upload options
export const multerOptions: MulterOptions = {
  // // Enable file size limits
  // limits: {
  //   fileSize: +process.env.MAX_FILE_SIZE
  // },
  // Check the mimetypes to allow for upload
  fileFilter: (req: any, file: any, cb: any): void => {
    if (file.mimetype.match(/\/(gif|jpe?g|bmp|png|pdf|psd|mp4|avi|mpeg|zip|x-zip-compressed|csv|vnd.ms-excel)$/)) {
      // Allow storage of file
      cb(null, true);
    } else {
      // Reject file
      cb(new HttpException(`Unsupported file type ${extname(file.originalname)}`, HttpStatus.BAD_REQUEST), false);
    }
  },
  // Storage properties
  storage: diskStorage({
    // Destination storage path details
    destination: (req: any, file: any, cb: any) => {
      const uploadPath = multerConfig.dest;
      // Create folder if doesn't exist
      if (!existsSync(uploadPath)) {
        mkdirSync(uploadPath);
      }
      cb(null, uploadPath);
    },
    // File modification details
    filename: (req: any, file: any, cb: any) => {
      // Calling the callback passing the random name generated with the original extension name
      cb(null, `${uuid()}${extname(file.originalname)}`);
    }
  })
};

export const sharedMulterOptions: MulterOptions = {
  ...multerOptions,
  storage: diskStorage({
    // Destination storage path details
    destination: (req: any, file: any, cb: any) => {
      ConfigManager.getSharedDir();
      const uploadPath = `${ConfigManager.getSharedDir()}${sep}${FixedValueConstant.SHARED_TEMP_DIR}`;
      // Create folder if doesn't exist
      if (!existsSync(uploadPath)) {
        mkdirSync(uploadPath);
      }
      cb(null, uploadPath);
    },
    // File modification details
    filename: (req: any, file: any, cb: any) => {
      // Calling the callback passing the random name generated with the original extension name
      cb(null, `${uuid()}${extname(file.originalname)}`);
    }
  })
};
