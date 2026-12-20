const { ImageKit } = require("@imagekit/nodejs");
const mongoose = require("mongoose");
const { randomUUID } = require("node:crypto");
const imagekit = process.env.ImageKit_Private_Key
  ? new ImageKit({ privateKey: process.env.ImageKit_Private_Key })
  : null;
const File = mongoose.model(
  "StoredFile",
  new mongoose.Schema({ _id: String, data: Buffer, mime: String }),
);
async function uploadFile(buffer, fileName, mime) {
  if (imagekit)
    return imagekit.files.upload({ file: buffer.toString("base64"), fileName });
  const fileId = "local-" + randomUUID();
  await File.create({ _id: fileId, data: buffer, mime });
  return { fileId, url: "/api/images/file/" + fileId };
}
async function deleteFile(fileId) {
  if (fileId.startsWith("local-")) return File.deleteOne({ _id: fileId });
  if (!imagekit) throw new Error("ImageKit key required for this file");
  return imagekit.files.delete(fileId);
}
module.exports = { uploadFile, deleteFile, File };
