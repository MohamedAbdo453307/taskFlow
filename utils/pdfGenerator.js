const PDFDocument = require("pdfkit");
const path = require("path");
const fs = require("fs");
class PDFGenerator {
  constructor({ type = "stream", res, fileName } = {}) {
    this.doc = new PDFDocument({ margin: 50 });
    if (type === "file") {
      const reportsDir = path.join(__dirname, "../uploads/reports");
      if (!fs.existsSync(reportsDir)) {
        fs.mkdirSync(reportsDir, { recursive: true });
      }
      this.doc.pipe(
        fs.createWriteStream(path.join(reportsDir, fileName || "report.pdf")),
      );
    }
    if (type === "stream") {
      res.setHeader("Content-Type", "application/pdf");
      this.doc.pipe(res);
    }
  }
  addHeader(text) {
    this.doc
      .fontSize(10)
      .text(text, 50, 20, {
        align: "center",
      })
      .moveDown(1.5);
  }
  addTitle(title) {
    this.doc
      .moveDown()
      .fontSize(24)
      .text(title, { align: "center", underline: true });

    this.doc.moveDown(2);
  }
  addImage(image) {
    this.doc.image(image, { fit: [150, 150], align: "center" });
  }
  addText(data) {
    this.doc.fontSize(18).text(data);
    this.doc.moveDown(1);
  }
  end() {
    this.doc.end();
  }
}
module.exports = PDFGenerator;
