// Minimal Multer file shape to avoid relying on Express.Multer namespace declarations
// (keeps this file self-contained and prevents TS errors when @types/multer isn't present)
type MulterFile = {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
  stream?: NodeJS.ReadableStream;
  destination?: string;
  filename?: string;
  path?: string;
};
import { PutObjectCommand } from "@aws-sdk/client-s3";
import s3 from "../config/s3";
const uploadFileToS3 = async (file: MulterFile) => {
  const key = `leave_documents/${Date.now()}-${file.originalname}`;
  const command = new PutObjectCommand({
    Bucket: process.env.AWS_BUCKET_NAME,
    Key: key,
    Body: file.buffer,
    ContentType: file.mimetype,
  });
  await s3.send(command);
  return `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
};
export default uploadFileToS3;
