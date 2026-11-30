import fs from 'fs';
import path from 'path';
import { PDFDocument } from 'pdf-lib';

async function fetchImageBuffer(url, retries = 3) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} ${res.statusText}`);
      }
      const arrayBuffer = await res.arrayBuffer();
      return Buffer.from(arrayBuffer);
    } catch (err) {
      if (attempt === retries) throw err;
      await new Promise((r) => setTimeout(r, 1000));
    }
  }
}

async function convertFlipbookToPdf({ title, baseUrl, totalPages, outputFiles }) {
  console.log(`\n========================================`);
  console.log(`Bắt đầu xử lý: ${title}`);
  console.log(`Tổng số trang: ${totalPages}`);
  console.log(`========================================`);

  const allExist = outputFiles.every((f) => fs.existsSync(f) && fs.statSync(f).size > 100000);
  if (allExist) {
    console.log(`-> File đã tồn tại đầy đủ, bỏ qua tải lại.`);
    return;
  }

  const pdfDoc = await PDFDocument.create();

  for (let i = 1; i <= totalPages; i++) {
    const imgUrl = `${baseUrl}/${i}.jpg`;
    process.stdout.write(`Đang tải trang ${i}/${totalPages}... `);
    const imgBuffer = await fetchImageBuffer(imgUrl);
    const embeddedImg = await pdfDoc.embedJpg(imgBuffer);
    const { width, height } = embeddedImg;

    const page = pdfDoc.addPage([width, height]);
    page.drawImage(embeddedImg, {
      x: 0,
      y: 0,
      width,
      height,
    });
  }

  console.log(`\nĐang biên dịch và lưu file PDF...`);
  const pdfBytes = await pdfDoc.save();

  for (const outputFile of outputFiles) {
    const dir = path.dirname(outputFile);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(outputFile, pdfBytes);
    console.log(`-> Đã lưu: ${outputFile} (${(pdfBytes.length / (1024 * 1024)).toFixed(2)} MB)`);
  }
}

async function main() {
  const rootDir = process.cwd();
  const pdfFolder = path.join(rootDir, 'tai-lieu-pdf');
  const webScansFolder = path.join(rootDir, 'apps', 'web', 'public', 'scans');

  // 1. Tài Liệu Lễ Nhạc Đường (47 trang)
  await convertFlipbookToPdf({
    title: 'Tài Liệu Lễ Nhạc Đường',
    baseUrl: 'https://caodaibanchinhdao.net/home/caodaibanchinhdao/sach/giaoly/lenhacduong/files/mobile',
    totalPages: 47,
    outputFiles: [
      path.join(pdfFolder, 'tai-lieu-le-nhac-duong.pdf'),
      path.join(webScansFolder, 'tai-lieu-le-nhac-duong.pdf'),
    ],
  });

  // 2. Tài Liệu Nguyện Vái Lạy (60 trang)
  await convertFlipbookToPdf({
    title: 'Tài Liệu Nguyện Vái Lạy - Hội Thánh Ban Hành',
    baseUrl: 'https://caodaibanchinhdao.net/home/caodaibanchinhdao/sach/giaoly/tailieunguyenvaylay/files/mobile',
    totalPages: 60,
    outputFiles: [
      path.join(pdfFolder, 'tai-lieu-nguyen-vai-lay.pdf'),
      path.join(webScansFolder, 'tai-lieu-nguyen-vai-lay.pdf'),
    ],
  });

  console.log(`\n🎉 Hoàn tất tải về và tạo file PDF cho cả 2 tài liệu thành công!`);
}

main().catch((err) => {
  console.error('Lỗi khi tải hoặc tạo PDF:', err);
  process.exit(1);
});
