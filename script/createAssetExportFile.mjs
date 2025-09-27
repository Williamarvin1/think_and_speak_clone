import { constantCase } from 'change-case';
import fs from 'fs';

const testFolder = './public/assets';

function getFiles(dir, files_) {
  files_ = files_ || [];
  var files = fs.readdirSync(dir);
  for (var i in files) {
    var name = dir + '/' + files[i];
    if (fs.statSync(name).isDirectory()) {
      getFiles(name, files_);
    } else {
      files_.push(name);
    }
  }
  return files_;
}

const files = getFiles(testFolder)
  .map((element) => {
    return element.replace(testFolder, '').replace('/', '');
  })
  .filter((element) => {
    return !(element.endsWith('.js') || element.endsWith('.DS_Store'));
  });
let importStr = '';
let pathStr = '';
let varStr = '';
let fileStr = '';
// try {
files.forEach((f) => {
  let splitted = f.split('.');
  let varName =
    constantCase(splitted[0].split('/').join('_').toUpperCase()) +
    '_' +
    splitted[1];
  importStr += `import ${varName.toLocaleLowerCase()} from  '@/../public/assets/${f}';\n`;
  pathStr += `const ${varName} = '/assets/${f}';\n`;
  varStr += `  ${varName},\n`;
  fileStr += `  ${varName}: ${varName.toLocaleLowerCase()},`;
});

let exportFile = `
${importStr}

${pathStr}

const assets = {
${varStr}}

export const assetFile = {
${fileStr}
}

export default assets;
`;

console.log(exportFile);
