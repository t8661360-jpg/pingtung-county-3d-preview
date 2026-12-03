// Gender expression and apparel choices are independent; every item is
// available with every gender setting, including unspecified identities.
export const AVATAR_OPTIONS={
 gender:['男','女','中性／不指定'],
 skin:['自然膚色','淺膚色','健康膚色','深膚色','小麥膚色','暖棕膚色'],
 body:['標準','高挑','圓潤','嬌小','健美'],
 face:['自然','微笑','圓眼','英氣','柔和'],
 eyeColor:['深棕','榛褐','海藍','墨綠'],
 hair:['短髮','長髮','捲髮','丸子頭','平頭','波波頭','側分瀏海','馬尾','編髮','日系層次','韓系微捲','俐落油頭'],
 hairColor:['自然黑','深咖啡','栗色','淺棕','銀灰','亞麻金','藍黑'],
 top:['海洋藍','暖陽橘','森林綠','薰衣紫','奶油白','櫻花粉','天空藍','葡萄紫','磚紅','深墨綠','亮黃色','炭灰'],
 outfit:['休閒上衣','正式西裝','襯衫','連身洋裝','運動服','水手風','客家花布','探索背心','節慶服飾'],
 bottom:['深藍褲','卡其褲','黑色褲','粉色裙','藍色短褲','休閒長褲','牛仔褲','運動短褲','格紋裙','白長褲','工作褲'],
 hat:['無','棒球帽','漁夫帽','草帽','貝雷帽','針織帽','遮陽帽','小禮帽'],
 shoes:['白色球鞋','黑色球鞋','紅色球鞋','棕色短靴','休閒涼鞋','藍色球鞋','粉白球鞋'],
 accessory:['無','背包','眼鏡','圍巾','斜背包','耳環','手錶','蝴蝶結','太陽眼鏡'],
 mobility:['步行','輪椅']
};
export const AVATAR_DEFAULTS={
 name:'幸福探險家',gender:'中性／不指定',skin:'自然膚色',body:'標準',face:'微笑',
 eyeColor:'深棕',hair:'短髮',hairColor:'自然黑',top:'海洋藍',outfit:'休閒上衣',
 bottom:'深藍褲',hat:'無',shoes:'白色球鞋',accessory:'無',mobility:'步行'
};
export const AVATAR_COLORS={
 skin:{'自然膚色':'#e9b88f','淺膚色':'#f4d2b4','健康膚色':'#bb7e55','深膚色':'#74482f','小麥膚色':'#d3a077','暖棕膚色':'#995b43'},
 eyeColor:{'深棕':'#403330','榛褐':'#71563b','海藍':'#537f9c','墨綠':'#43756a'},
 hairColor:{'自然黑':'#272628','深咖啡':'#47352f','栗色':'#754735','淺棕':'#a67a52','銀灰':'#a9b0b7','亞麻金':'#c9ab75','藍黑':'#2c3e54'},
 top:{'海洋藍':'#54a6c9','暖陽橘':'#e79b5a','森林綠':'#65ad85','薰衣紫':'#a58acb','奶油白':'#f6e9cc','櫻花粉':'#e5a6c6','天空藍':'#7ebad7','葡萄紫':'#8f69ac','磚紅':'#b86863','深墨綠':'#347762','亮黃色':'#f3d36c','炭灰':'#59616e'},
 bottom:{'深藍褲':'#3d648a','卡其褲':'#b6a17d','黑色褲':'#343e49','粉色裙':'#db92ae','藍色短褲':'#6d9dc4','休閒長褲':'#8c9b8b','牛仔褲':'#507aa3','運動短褲':'#6e95a0','格紋裙':'#ab8b94','白長褲':'#e7e4da','工作褲':'#776a60'},
 shoes:{'白色球鞋':'#f4f3ec','黑色球鞋':'#3c4548','紅色球鞋':'#cb655e','棕色短靴':'#9b7353','休閒涼鞋':'#d6b491','藍色球鞋':'#638cb7','粉白球鞋':'#e8b8c5'}
};
export function normalizeAvatar(input){
 const src=input&&typeof input==='object'?input:{};
 const out={...AVATAR_DEFAULTS};
 for(const key of Object.keys(out)){
  if(key==='name'){if(typeof src.name==='string')out.name=src.name.trim().slice(0,18)||out.name;continue}
  if(AVATAR_OPTIONS[key]?.includes(src[key]))out[key]=src[key];
 }
 return out;
}
