const express = require("express");
const router = express.Router();
const ticketController = require("../controller/ticketController");
const multer = require("multer");
const multerS3 = require("multer-s3");

const { s3 } = require("../config/aws");
const upload = multer({
  storage: multerS3({
    s3: s3,
    bucket: "product-images-s3-cnm",
    key: function (req, file, cb) {
      cb(null, Date.now() + "-" + file.originalname);
    },
  }),
});

router.get("/", ticketController.index);
router.get("/delete/:id", ticketController.delete);
router.get("/add", ticketController.showAdd);
router.post("/add", upload.single("image"), ticketController.create);
router.get("/edit/:id", ticketController.showUpdate);
router.post("/edit/:id", upload.single("image"),ticketController.update);
module.exports = router;
