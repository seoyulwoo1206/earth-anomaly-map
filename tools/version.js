// index.html이 부르는 이 폴더의 js 주소에 ?v=내용값을 붙인다. 파일 내용이 바뀌면 값도 바뀐다.
//   node tools/version.js          index.html을 고친다
//   node tools/version.js --check  커밋할 내용이 맞는지만 본다(.githooks/pre-commit이 부른다)
const fs=require('fs'),path=require('path'),{createHash}=require('crypto'),{execFileSync}=require('child_process');
const root=path.join(__dirname,'..'),check=process.argv.includes('--check');
const read=f=>check?execFileSync('git',['show',':'+f],{cwd:root,encoding:'utf8',maxBuffer:1e8}):fs.readFileSync(path.join(root,f),'utf8');
// 줄바꿈 방식(CRLF, LF)이 달라도 같은 값이 나오게 한다
const hash=f=>createHash('sha256').update(read(f).replace(/\r\n/g,'\n')).digest('hex').slice(0,8);
const html=read('index.html'),wrong=[];let n=0;
const next=html.replace(/(<script src=")(?!https?:)([^"?]+)(\?v=[^"]*)?(")/g,(m,a,f,v='',b)=>{n++;const w='?v='+hash(f);if(v!==w)wrong.push(f);return a+f+w+b});
if(!n){console.error('index.html에서 js 주소를 찾지 못했습니다.');process.exit(1)}
if(check){
  if(wrong.length){console.error(`버전 값이 맞지 않는 파일: ${wrong.join(', ')}\nnode tools/version.js 를 실행하고 index.html을 다시 git add 한 뒤 커밋하세요.`);process.exit(1)}
}else{
  if(wrong.length)fs.writeFileSync(path.join(root,'index.html'),next);
  console.log(wrong.length?`버전 값을 바꾼 파일: ${wrong.join(', ')}`:'모든 버전 값이 맞습니다.');
}
