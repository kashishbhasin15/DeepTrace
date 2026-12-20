const express = require("express");
const router = express.Router();
const uploadMiddleware = require("../middlewares/upload.middleware");
const uploadController = require("../controller/image.controller");
const authMiddleware = require("../middlewares/auth.middleware");

router.post(
  "/upload",
  authMiddleware.authUser,
  uploadMiddleware.single("image"),
  uploadController.uploadImage,
);

router.get("/my-images", authMiddleware.authUser, uploadController.getMyImages);

router.post(
  "/detect",
  authMiddleware.authUser,
  uploadMiddleware.single("image"),
  uploadController.detectImage,
);

router.delete("/:id", authMiddleware.authUser, uploadController.deleteImage);

const Image = require("../models/image.model");
const { File } = require("../services/storage.services");
router.get("/file/:key", authMiddleware.authUser, async (req, res) => {
  const owner = await Image.exists({
    user: req.user.id,
    fileId: req.params.key,
  });
  const file = owner && (await File.findById(req.params.key));
  if (!file) return res.sendStatus(404);
  res.set("X-Content-Type-Options", "nosniff").type(file.mime).send(file.data);
});
router.get("/report/:id", authMiddleware.authUser, async (req, res) => {
  if (!/^[a-f0-9]{24}$/i.test(req.params.id)) return res.sendStatus(404);
  const imageRecord = await Image.findOne({
    user: req.user.id,
    _id: req.params.id,
  });
  if (!imageRecord?.detectionResult)
    return res.status(404).json({ message: "Report unavailable" });
  res.json({ imageRecord });
});
module.exports = router;
