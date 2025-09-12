const fs = require("fs");
const crypto = require("crypto");

async function guttmannDelete(filePath, progressCb = () => {}) {
  return new Promise((resolve, reject) => {
    fs.stat(filePath, (err, stats) => {
      if (err) return reject(err);
      const size = stats.size;
      const fd = fs.openSync(filePath, "r+");

      try {
        for (let pass = 0; pass < 35; pass++) {
          const randomData = crypto.randomBytes(size);
          fs.writeSync(fd, randomData, 0, size, 0);
          progressCb(pass + 1, 35);
        }
        fs.closeSync(fd);
        fs.unlinkSync(filePath);
        resolve();
      } catch (err) {
        reject(err);
      }
    });
  });
}

module.exports = { guttmannDelete };
