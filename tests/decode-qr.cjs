const jsQR=require('./vendor/jsQR.cjs');
const {readFileSync}=require('node:fs');
const [width,height]=process.argv.slice(2).map(Number);
const bytes=readFileSync(0),result=jsQR(new Uint8ClampedArray(bytes),width,height,{inversionAttempts:'dontInvert'});
if(!result)process.exit(1);process.stdout.write(result.data);
