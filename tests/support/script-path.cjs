// Finds a script by file name in assets/js/<area>/, so tests need not know which area it lives in.
const fs = require('fs');
const path = require('path');
const base = path.join(__dirname, '..', '..', 'assets', 'js');
module.exports = name => {
  for (const area of fs.readdirSync(base)) {
    const file = path.join(base, area, name);
    if (fs.existsSync(file)) return file;
  }
  throw new Error('No script named ' + name + ' in assets/js');
};
