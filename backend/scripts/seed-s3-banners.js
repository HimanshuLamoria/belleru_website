const fs = require('fs');
const path = require('path');
const db = require('../src/config/firebase');
const s3Service = require('../src/services/awsS3.service');

const imageDir = path.resolve(__dirname, '../../public/images');
const files = ['first-image1.jpg', 'first-image2.jpg', 'first-image3.jpg', 'first-image4.jpg'];

async function seedBanners() {
  for (let index = 0; index < files.length; index += 1) {
    const fileName = files[index];
    const filePath = path.join(imageDir, fileName);
    const buffer = fs.readFileSync(filePath);
    const upload = await s3Service.uploadImage({
      originalname: fileName,
      mimetype: 'image/jpeg',
      buffer,
      size: buffer.length
    }, 'banners');

    const id = `hero-banner-${index + 1}`;
    const payload = {
      title: `Hero Banner ${index + 1}`,
      image: upload.url,
      s3Key: upload.key,
      sortOrder: index + 1,
      status: 'active',
      updatedAt: new Date().toISOString(),
      createdAt: new Date().toISOString()
    };

    await db.collection('banners').doc(id).set(payload, { merge: true });
    console.log(`${id}: ${upload.url}`);
  }
}

seedBanners().catch((error) => {
  console.error(error);
  process.exit(1);
});