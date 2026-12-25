const fs=require("node:fs"),esbuild=require("esbuild")
const script=esbuild.buildSync({entryPoints:["js/app.js"],bundle:true,write:false,minify:true,format:"iife",target:"es2020"}).outputFiles[0].text;
const css=fs.readFileSync("style.css","utf8");
const html=fs.readFileSync("index.html","utf8").replace('<script src="media.js"></script>',"").replace('<link rel="stylesheet" href="style.css" />',()=>'<style>'+css+'</style>').replace('<script type="module" src="js/app.js"></script>',()=>'<script>'+fs.readFileSync("media.js","utf8")+'\n'+script.replace(/<\/script/gi,"<\\/script")+'</script>');
fs.writeFileSync("../PLAY.html",html);fs.writeFileSync("../index.html",html);
