const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? walkDir(dirPath, callback) : callback(path.join(dir, f));
  });
}

walkDir('./src', function(filePath) {
  if (filePath.endsWith('.tsx') || filePath.endsWith('.ts') || filePath.endsWith('.css')) {
    let content = fs.readFileSync(filePath, 'utf8');
    // regex matches rgba(var(--primary-XXX),
    let replaced = content.replace(/rgba\(\s*var\(--primary-(\d+)\)\s*,/g, 'rgba(var(--primary-$1) /');
    if (content !== replaced) {
      fs.writeFileSync(filePath, replaced);
      console.log('Fixed', filePath);
    }
  }
});
