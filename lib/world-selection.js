export function selectWorld(rows,keys){
 const images=rows.filter(x=>['scene','wallpaper','character'].includes(x.kind));
 const videos=rows.filter(x=>x.kind==='video'&&['video/mp4','video/webm','video/ogg'].includes(x.mime));
 for(const key of keys){const scene=videos.find(x=>x.theme_key===key)||images.find(x=>x.theme_key===key);if(scene){const poster=scene.kind==='video'?(images.find(x=>x.theme_key===key)||null):scene;return {scene,poster,music:rows.find(x=>x.kind==='music')||null}}}
 return {scene:null,poster:null,music:rows.find(x=>x.kind==='music')||null};
}