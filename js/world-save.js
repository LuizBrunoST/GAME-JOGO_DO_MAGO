/* World validation is independent of the engine so corrupt saves can be tested. */
(function(root,factory){
  if(typeof module==='object'&&module.exports) module.exports=factory();
  else root.GameWorld=factory();
})(globalThis,function(){
  const finite=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=1000000;
  function validate(w,level){
    if(!w||w.level!==level||!finite(w.x)||!finite(w.y)||typeof w.mirror!=='boolean'||
      !Array.isArray(w.coins)||w.coins.length>256||!Array.isArray(w.enemies)||w.enemies.length>256) return null;
    const coins=[],seen=new Set(),enemies=[];
    for(const p of w.coins){
      if(!Array.isArray(p)||p.length!==2||!p.every(n=>Number.isInteger(n)&&n>=0&&n<4096)) return null;
      const key=p.join(',');
      if(seen.has(key)) return null;
      seen.add(key);coins.push([p[0],p[1]]);
    }
    for(const e of w.enemies){
      if(!e||!finite(e.x)||!finite(e.y)||typeof e.mirror!=='boolean'||
        !Number.isInteger(e.species)||e.species<0||e.species>3) return null;
      enemies.push({x:e.x,y:e.y,mirror:e.mirror,species:e.species});
    }
    const result={level,x:w.x,y:w.y,mirror:w.mirror,coins,enemies};
    if(w.relocated===true) result.relocated=true;
    return result;
  }
  function safePosition(grid,x,y,size=24,tile=32){
    if(!Array.isArray(grid)||!grid.length||!grid[0].length||!finite(x)||!finite(y)) return false;
    const left=Math.floor((x-size/2)/tile),right=Math.floor((x+size/2-0.01)/tile);
    const top=Math.floor((y-size/2)/tile),bottom=Math.floor((y+size/2-0.01)/tile);
    if(left<0||top<0||right>=grid[0].length||bottom>=grid.length) return false;
    for(let row=top;row<=bottom;row++) for(let col=left;col<=right;col++)
      // Avoid solid tiles and interactive hazards when restoring the player.
      if(!['0','9'].includes(String(grid[row]?.[col]))) return false;
    return true;
  }
  function inBounds(grid,x,y,tile=32){
    return finite(x)&&finite(y)&&y<grid.length*tile&&x<grid[0].length*tile;
  }
  return {validate,safePosition,inBounds};
});
