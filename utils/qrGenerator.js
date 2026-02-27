const QRCode = require("qrcode");
class QRGenerator {
  static async generateToBuffer(data) {
    return await QRCode.toBuffer(data);
  }
  static async generateToFile(filePath, data) {
    return await QRCode.toFile(filePath, data);
  }
  static async generateToDataURL(data) {
    return await QRCode.toDataURL(data);
  }
}
module.exports = QRGenerator;
