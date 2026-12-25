const fs=require("node:fs"),path=require("node:path");
const cwd=__dirname,imports={},visited=new Set();
function moduleFile(file){
 const relative=path.relative(cwd,file).replaceAll(path.sep,"/"),id="dsf:"+relative;
 if(visited.has(id))return id;
 visited.add(id);
 let source=fs.readFileSync(file,"utf8");
 source=source.replace(/(\bfrom\s*["'])(\.[^"']+)(["'])/g,(_,a,target,b)=>a+moduleFile(path.resolve(path.dirname(file),target))+b);
 imports[id]="data:text/javascript;base64,"+Buffer.from(source).toString("base64");
 return id;
}
const entry=moduleFile(path.join(cwd,"js/app.js"));
const css=fs.readFileSync(path.join(cwd,"style.css"),"utf8");
const html=fs.readFileSync(path.join(cwd,"index.html"),"utf8")
 .replace('<link rel="stylesheet" href="style.css" />',()=>'<style>'+css+'</style>')
 .replace('<script src="media.js"></script>',()=>'<script>'+fs.readFileSync(path.join(cwd,"media.js"),"utf8")+'</script>')
 .replace('<script type="module" src="js/app.js"></script>',()=>'<script type="importmap">'+JSON.stringify({imports})+'</script><script type="module">import "'+entry+'";</script>');
for(const name of ["PLAY.html","index.html"])fs.writeFileSync(path.join(cwd,"..",name),html);
console.log("Built standalone PLAY.html and index.html",Object.keys(imports).length,"modules");
