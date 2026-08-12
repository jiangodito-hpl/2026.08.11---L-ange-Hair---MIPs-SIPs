const fs = require('fs');
const { PNG } = require('pngjs');

const data = fs.readFileSync('c:/Users/HPL/Documents/MIP1-scratch-inGoodTaste/src/Assets/outlline.png');
const png = PNG.sync.read(data);

let minX = png.width, maxX = 0, minY = png.height, maxY = 0;

for (let y = 0; y < png.height; y++) {
  for (let x = 0; x < png.width; x++) {
    const idx = (png.width * y + x) << 2;
    const r = png.data[idx];
    const g = png.data[idx + 1];
    const b = png.data[idx + 2];
    const a = png.data[idx + 3];
    
    // Check if red-ish (e.g., R > 150, G < 100, B < 100, A > 100)
    if (r > 150 && g < 100 && b < 100 && a > 100) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
}

console.log('Image size:', png.width, 'x', png.height);
console.log('Red box bounds: left=' + minX + ', right=' + maxX + ', top=' + minY + ', bottom=' + maxY);
console.log('Padding: left=' + minX + ', right=' + (png.width - 1 - maxX) + ', top=' + minY + ', bottom=' + (png.height - 1 - maxY));
