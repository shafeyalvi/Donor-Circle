const path = require("path");
const fs = require("fs");
const { v2: cloudinary } = require("cloudinary");

// CLOUDINARY_URL set ho to file Cloudinary pe jati hai (live), warna local uploads/ folder mein (sirf development).
// Return value: file ka link (Cloudinary) ya filename (local).
const useCloud = () => !!process.env.CLOUDINARY_URL;

const saveFile = (file) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const base = Date.now() + "-" + Math.round(Math.random() * 1e9);

  if (!useCloud()) {
    const dir = path.join(__dirname, "..", "uploads");
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, base + ext), file.buffer);
    return Promise.resolve(base + ext);
  }

  const isPdf = ext === ".pdf";
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder: "donor-circle",
          resource_type: isPdf ? "raw" : "image",
          public_id: isPdf ? base + ext : base,
        },
        (err, result) => (err ? reject(err) : resolve(result.secure_url))
      )
      .end(file.buffer);
  });
};

module.exports = saveFile;
