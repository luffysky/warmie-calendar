export const behaviors={
sleep:{label:'睡觉',line:'本喵正在研究梦里的鱼。',ms:22000},
stretch:{label:'伸懒腰',line:'前爪伸直，尾巴也要做早操。',ms:4200},
walk:{label:'散步',line:'巡逻一下这个小世界。',ms:8500},
watch:{label:'观察',line:'咦，今天有什么新鲜事？',ms:14000},
groom:{label:'洗脸',line:'整理一下毛毛，继续营业。',ms:8000},
play:{label:'玩毛线',line:'抓到啦！差一点又让它跑了。',ms:8500},
peek:{label:'探头',line:'喵？',ms:5000},
journal:{label:'陪写日记',line:'笔尖忙着呢，本喵安静趴一会儿。',ms:18000},
finance:{label:'记账小助手',line:'小眼镜已戴好，认真看账本。',ms:18000},
music:{label:'听音乐',line:'尾巴今天也有节拍。',ms:15000},
celebrate:{label:'撒花',line:'完成一件事！猫爪鼓掌！',ms:6500},
pet:{label:'被摸摸',line:'呼噜～',ms:4500},
feed:{label:'吃零食',line:'小鱼干消失术，表演完毕。',ms:5000},
hide:{label:'躲猫猫',line:'猜猜本喵藏在哪里？',ms:9000}
};
export const discoveries=[
{id:'star',icon:'✦',name:'窗边小星星',text:'巡逻的时候发现一颗小星星，收进收藏盒啦。'},
{id:'flower',icon:'✿',name:'小小花朵',text:'在虚拟花园捡到一朵花，今天可以带回家。'},
{id:'yarn',icon:'🧶',name:'粉色毛线团',text:'和毛线球大战三个回合，最后决定把它收藏起来。'},
{id:'shell',icon:'🐚',name:'月光贝壳',text:'想象中的海边寄来一枚小贝壳。'},
{id:'paper',icon:'💌',name:'猫爪便签',text:'写了一张小纸条：记得给自己留一点休息时间。'},
{id:'bell',icon:'🔔',name:'金色小铃铛',text:'找到一颗亮晶晶的小铃铛，叮！'},
{id:'leaf',icon:'🍃',name:'风的书签',text:'收藏了一片虚拟落叶，给今天夹个书签。'},
{id:'moon',icon:'☾',name:'月牙挂件',text:'夜里巡逻，发现一枚小月牙。'}
];
export function chooseBehavior({hour,context='',playing=false,previous='',random=Math.random}){
 const pool=playing?['music','watch','stretch']:context==='journal'?['journal','sleep','watch']:context==='finance'?['finance','watch','groom']:hour<6||hour>=22?['sleep','sleep','groom','watch']:['walk','watch','stretch','groom','play','peek','sleep','hide'];
 const choices=pool.filter(x=>x!==previous);return choices[Math.min(choices.length-1,Math.floor(random()*choices.length))]||'watch';
}
export function discoveryFor(day,slot){let hash=0;for(const x of day+':'+slot)hash=(Math.imul(hash,31)+x.charCodeAt(0))>>>0;return discoveries[hash%discoveries.length]}
export function safeContext(kind){return kind==='journal'?'journal':['expense','income','goal'].includes(kind)?'finance':''}
