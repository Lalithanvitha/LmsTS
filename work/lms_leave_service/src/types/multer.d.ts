declare namespace Multer {
  interface File {
    // S3 upload middleware commonly adds `location` for the uploaded file URL
    location?: string;
  }
}
