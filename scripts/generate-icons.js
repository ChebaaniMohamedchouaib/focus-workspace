const sharp = require('sharp');
const path = require('path');

const inputFile = path.join(__dirname, '../public/FocusWorkSpace.jpeg');
const output192 = path.join(__dirname, '../public/icon-192x192.png');
const output512 = path.join(__dirname, '../public/icon-512x512.png');

async function generateIcons() {
  try {
    console.log('Generating 192x192 icon...');
    await sharp(inputFile)
      .resize(192, 192, { fit: 'cover' })
      .toFormat('png')
      .toFile(output192);

    console.log('Generating 512x512 icon...');
    await sharp(inputFile)
      .resize(512, 512, { fit: 'cover' })
      .toFormat('png')
      .toFile(output512);

    console.log('Icons generated successfully!');
  } catch (error) {
    console.error('Error generating icons:', error);
  }
}

generateIcons();
